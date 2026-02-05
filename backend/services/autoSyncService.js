/**
 * SERVICIO DE SINCRONIZACION AUTOMATICA
 *
 * Este servicio maneja:
 * - Sincronizacion automatica con intervalo configurable
 * - Reglas de sincronizacion
 * - Deteccion y logging de conflictos
 */

const pool = require('../config/postgresql');
const { getDb } = require('../config/mongodb');
const syncService = require('./syncService');

// Estado de la sincronizacion automatica
let syncInterval = null;
let isRunning = false;

// Configuracion por defecto - HABILITADO por defecto
const defaultConfig = {
    enabled: true,  // Sincronizacion automatica activada por defecto
    intervalMinutes: 2,  // Cada 2 minutos
    rules: {
        pacientes: {
            enabled: true,
            direction: 'pg_to_mongo',  // pg_to_mongo, mongo_to_pg, bidirectional
            conflictStrategy: 'ultima_actualizacion',  // ultima_actualizacion, prioridad_postgres, prioridad_mongo
            autoResolve: true
        },
        medicos: {
            enabled: true,
            direction: 'pg_to_mongo',
            conflictStrategy: 'prioridad_postgres',
            autoResolve: true
        },
        sesiones: {
            enabled: true,
            direction: 'mongo_to_pg',
            conflictStrategy: 'prioridad_mongo',
            autoResolve: true
        }
    }
};

let currentConfig = { ...defaultConfig };

const autoSyncService = {

    // ============================================================
    // CONFIGURACION
    // ============================================================

    getConfig() {
        return {
            ...currentConfig,
            isRunning,
            nextSync: syncInterval ? new Date(Date.now() + currentConfig.intervalMinutes * 60 * 1000) : null
        };
    },

    async updateConfig(newConfig) {
        currentConfig = { ...currentConfig, ...newConfig };

        // Si se cambio el estado de enabled, iniciar o detener
        if (newConfig.enabled !== undefined) {
            if (newConfig.enabled) {
                this.start();
            } else {
                this.stop();
            }
        }

        // Loguear cambio de configuracion
        await this.logConflict({
            tipo: 'CONFIG_CHANGE',
            mensaje: 'Configuracion de sincronizacion actualizada',
            detalles: newConfig,
            resuelto: true,
            resolucion: 'Configuracion aplicada'
        });

        return this.getConfig();
    },

    // ============================================================
    // CONTROL DE SINCRONIZACION AUTOMATICA
    // ============================================================

    start() {
        if (syncInterval) {
            clearInterval(syncInterval);
        }

        console.log(`[AutoSync] Iniciando sincronizacion automatica cada ${currentConfig.intervalMinutes} minutos`);

        // Ejecutar inmediatamente al iniciar
        this.runSync();

        // Configurar intervalo
        syncInterval = setInterval(() => {
            this.runSync();
        }, currentConfig.intervalMinutes * 60 * 1000);

        isRunning = true;
    },

    stop() {
        if (syncInterval) {
            clearInterval(syncInterval);
            syncInterval = null;
        }
        isRunning = false;
        console.log('[AutoSync] Sincronizacion automatica detenida');
    },

    async runSync() {
        if (!currentConfig.enabled) return;

        console.log('[AutoSync] Ejecutando sincronizacion automatica...');
        const startTime = Date.now();
        const results = {
            timestamp: new Date(),
            conflictosDetectados: [],
            conflictosResueltos: [],
            errores: []
        };

        try {
            const rules = currentConfig.rules;

            // Detectar conflictos ANTES de sincronizar
            const conflictos = await this.detectConflicts();
            results.conflictosDetectados = conflictos;

            // Resolver conflictos automaticamente si esta configurado
            for (const conflicto of conflictos) {
                const rule = rules[conflicto.entidad];
                if (rule && rule.autoResolve) {
                    try {
                        await this.resolveConflictWithStrategy(conflicto, rule.conflictStrategy);
                        conflicto.resuelto = true;
                        conflicto.resolucion = rule.conflictStrategy;
                        results.conflictosResueltos.push(conflicto);
                    } catch (err) {
                        conflicto.error = err.message;
                        results.errores.push({ conflicto, error: err.message });
                    }
                }

                // Loguear cada conflicto
                await this.logConflict(conflicto);
            }

            // Ejecutar sincronizaciones segun reglas
            if (rules.pacientes.enabled) {
                if (rules.pacientes.direction === 'pg_to_mongo' || rules.pacientes.direction === 'bidirectional') {
                    await syncService.syncPacientesToMongo();
                }
            }

            if (rules.medicos.enabled) {
                if (rules.medicos.direction === 'pg_to_mongo' || rules.medicos.direction === 'bidirectional') {
                    await syncService.syncMedicosToMongo();
                }
            }

            if (rules.sesiones.enabled) {
                if (rules.sesiones.direction === 'mongo_to_pg' || rules.sesiones.direction === 'bidirectional') {
                    await syncService.syncSesionesToPostgres();
                }
            }

            const duration = Math.round((Date.now() - startTime) / 1000);
            console.log(`[AutoSync] Completado en ${duration}s. Conflictos: ${conflictos.length}, Resueltos: ${results.conflictosResueltos.length}`);

            // Loguear sincronizacion completada
            await this.logConflict({
                tipo: 'SYNC_COMPLETED',
                mensaje: `Sincronizacion automatica completada`,
                detalles: {
                    duracion_segundos: duration,
                    conflictos_detectados: conflictos.length,
                    conflictos_resueltos: results.conflictosResueltos.length
                },
                resuelto: true
            });

            return results;

        } catch (error) {
            console.error('[AutoSync] Error:', error);
            await this.logConflict({
                tipo: 'SYNC_ERROR',
                mensaje: 'Error en sincronizacion automatica',
                detalles: { error: error.message },
                resuelto: false
            });
            throw error;
        }
    },

    // ============================================================
    // DETECCION DE CONFLICTOS
    // ============================================================

    async detectConflicts() {
        const conflictos = [];
        const db = getDb();

        try {
            // Detectar conflictos en pacientes
            const pacientesPG = await pool.query('SELECT id, nombre, apellido, telefono, updated_at FROM pacientes');

            for (const pg of pacientesPG.rows) {
                const mongo = await db.collection('pacientes_completos').findOne({ postgres_id: pg.id });

                if (mongo) {
                    const diferencias = this.comparePaciente(pg, mongo);
                    if (diferencias.length > 0) {
                        conflictos.push({
                            tipo: 'DATA_CONFLICT',
                            entidad: 'pacientes',
                            id: pg.id,
                            mensaje: `Conflicto en paciente ID ${pg.id}`,
                            diferencias,
                            postgres: {
                                nombre: `${pg.nombre} ${pg.apellido}`,
                                telefono: pg.telefono,
                                updated_at: pg.updated_at
                            },
                            mongodb: {
                                nombre: mongo.datos_personales?.nombre_completo,
                                telefono: mongo.contacto?.telefono,
                                updated_at: mongo.metadata?.updated_at
                            },
                            resuelto: false
                        });
                    }
                }
            }

            // Detectar conflictos en medicos
            const medicosPG = await pool.query('SELECT id, nombre, apellido, telefono, updated_at FROM personal_medico');

            for (const pg of medicosPG.rows) {
                const mongo = await db.collection('medicos_sync').findOne({ postgres_id: pg.id });

                if (mongo) {
                    const diferencias = this.compareMedico(pg, mongo);
                    if (diferencias.length > 0) {
                        conflictos.push({
                            tipo: 'DATA_CONFLICT',
                            entidad: 'personal_medico',
                            id: pg.id,
                            mensaje: `Conflicto en medico ID ${pg.id}`,
                            diferencias,
                            postgres: {
                                nombre: `${pg.nombre} ${pg.apellido}`,
                                telefono: pg.telefono,
                                updated_at: pg.updated_at
                            },
                            mongodb: {
                                nombre: mongo.nombre_completo,
                                telefono: mongo.telefono,
                                updated_at: mongo.synced_at
                            },
                            resuelto: false
                        });
                    }
                }
            }

        } catch (error) {
            console.error('[AutoSync] Error detectando conflictos:', error);
        }

        return conflictos;
    },

    comparePaciente(pg, mongo) {
        const diferencias = [];

        const pgNombre = `${pg.nombre} ${pg.apellido}`;
        const mongoNombre = mongo.datos_personales?.nombre_completo;

        if (pgNombre !== mongoNombre) {
            diferencias.push({
                campo: 'nombre',
                postgres: pgNombre,
                mongodb: mongoNombre
            });
        }

        if (pg.telefono !== mongo.contacto?.telefono) {
            diferencias.push({
                campo: 'telefono',
                postgres: pg.telefono,
                mongodb: mongo.contacto?.telefono
            });
        }

        return diferencias;
    },

    compareMedico(pg, mongo) {
        const diferencias = [];

        const pgNombre = `Dr. ${pg.nombre} ${pg.apellido}`;
        const mongoNombre = mongo.nombre_completo;

        if (pgNombre !== mongoNombre) {
            diferencias.push({
                campo: 'nombre',
                postgres: pgNombre,
                mongodb: mongoNombre
            });
        }

        if (pg.telefono !== mongo.telefono) {
            diferencias.push({
                campo: 'telefono',
                postgres: pg.telefono,
                mongodb: mongo.telefono
            });
        }

        return diferencias;
    },

    // ============================================================
    // RESOLUCION DE CONFLICTOS
    // ============================================================

    async resolveConflictWithStrategy(conflicto, strategy) {
        const db = getDb();
        const { entidad, id } = conflicto;

        switch (strategy) {
            case 'ultima_actualizacion':
                // Comparar timestamps y usar el mas reciente
                const pgTime = new Date(conflicto.postgres.updated_at).getTime();
                const mongoTime = new Date(conflicto.mongodb.updated_at).getTime();

                if (pgTime > mongoTime) {
                    // PostgreSQL es mas reciente -> actualizar MongoDB
                    await this.applyPgToMongo(entidad, id);
                    return 'postgres_wins';
                } else {
                    // MongoDB es mas reciente -> actualizar PostgreSQL
                    await this.applyMongoToPg(entidad, id);
                    return 'mongo_wins';
                }

            case 'prioridad_postgres':
                await this.applyPgToMongo(entidad, id);
                return 'postgres_applied';

            case 'prioridad_mongo':
                await this.applyMongoToPg(entidad, id);
                return 'mongo_applied';

            default:
                throw new Error(`Estrategia desconocida: ${strategy}`);
        }
    },

    async applyPgToMongo(entidad, id) {
        const db = getDb();

        if (entidad === 'pacientes') {
            const pg = await pool.query('SELECT * FROM pacientes WHERE id = $1', [id]);
            if (pg.rows.length > 0) {
                const paciente = pg.rows[0];
                await db.collection('pacientes_completos').updateOne(
                    { postgres_id: id },
                    {
                        $set: {
                            'datos_personales.nombre': paciente.nombre,
                            'datos_personales.apellido': paciente.apellido,
                            'datos_personales.nombre_completo': `${paciente.nombre} ${paciente.apellido}`,
                            'contacto.telefono': paciente.telefono,
                            'metadata.updated_at': new Date(),
                            'metadata.conflict_resolved': true,
                            'metadata.resolution_source': 'postgresql'
                        },
                        $unset: { 'metadata.nota_conflicto': '' }
                    }
                );
            }
        } else if (entidad === 'personal_medico') {
            const pg = await pool.query('SELECT * FROM personal_medico WHERE id = $1', [id]);
            if (pg.rows.length > 0) {
                const medico = pg.rows[0];
                await db.collection('medicos_sync').updateOne(
                    { postgres_id: id },
                    {
                        $set: {
                            nombre: medico.nombre,
                            apellido: medico.apellido,
                            nombre_completo: `Dr. ${medico.nombre} ${medico.apellido}`,
                            telefono: medico.telefono,
                            synced_at: new Date(),
                            conflict_resolved: true,
                            resolution_source: 'postgresql'
                        }
                    }
                );
            }
        }
    },

    async applyMongoToPg(entidad, id) {
        const db = getDb();

        if (entidad === 'pacientes') {
            const mongo = await db.collection('pacientes_completos').findOne({ postgres_id: id });
            if (mongo) {
                await pool.query(`
                    UPDATE pacientes SET
                        nombre = $1,
                        telefono = $2,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = $3
                `, [
                    mongo.datos_personales?.nombre || mongo.nombre,
                    mongo.contacto?.telefono || mongo.telefono,
                    id
                ]);
            }
        } else if (entidad === 'personal_medico') {
            const mongo = await db.collection('medicos_sync').findOne({ postgres_id: id });
            if (mongo) {
                await pool.query(`
                    UPDATE personal_medico SET
                        nombre = $1,
                        telefono = $2,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = $3
                `, [mongo.nombre, mongo.telefono, id]);
            }
        }
    },

    // ============================================================
    // SISTEMA DE LOGS
    // ============================================================

    async logConflict(conflicto) {
        try {
            await pool.query(`
                INSERT INTO logs_conflictos
                (tipo, entidad, registro_id, mensaje, detalles, resuelto, resolucion, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
            `, [
                conflicto.tipo,
                conflicto.entidad || null,
                conflicto.id || null,
                conflicto.mensaje,
                JSON.stringify(conflicto.detalles || conflicto.diferencias || {}),
                conflicto.resuelto || false,
                conflicto.resolucion || null
            ]);
        } catch (error) {
            // Si la tabla no existe, crearla
            if (error.code === '42P01') {
                await this.createLogsTable();
                await this.logConflict(conflicto);
            } else {
                console.error('[AutoSync] Error guardando log:', error);
            }
        }
    },

    async createLogsTable() {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS logs_conflictos (
                id SERIAL PRIMARY KEY,
                tipo VARCHAR(50) NOT NULL,
                entidad VARCHAR(50),
                registro_id INTEGER,
                mensaje TEXT,
                detalles JSONB,
                resuelto BOOLEAN DEFAULT FALSE,
                resolucion VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('[AutoSync] Tabla logs_conflictos creada');
    },

    async getConflictLogs(limit = 100, onlyUnresolved = false) {
        try {
            let query = 'SELECT * FROM logs_conflictos';
            const params = [];

            if (onlyUnresolved) {
                query += ' WHERE resuelto = FALSE';
            }

            query += ' ORDER BY created_at DESC LIMIT $1';
            params.push(limit);

            const result = await pool.query(query, params);
            return result.rows;
        } catch (error) {
            if (error.code === '42P01') {
                await this.createLogsTable();
                return [];
            }
            throw error;
        }
    },

    async clearLogs() {
        await pool.query('DELETE FROM logs_conflictos');
        return { success: true, message: 'Logs eliminados' };
    },

    // Detectar conflictos manualmente (sin resolver)
    async manualDetectConflicts() {
        const conflictos = await this.detectConflicts();

        // Loguear cada conflicto detectado
        for (const conflicto of conflictos) {
            await this.logConflict(conflicto);
        }

        return conflictos;
    },

    // Forzar sincronizacion manual
    async forceSyncNow() {
        const wasEnabled = currentConfig.enabled;
        currentConfig.enabled = true;
        const result = await this.runSync();
        currentConfig.enabled = wasEnabled;
        return result;
    }
};

module.exports = autoSyncService;
