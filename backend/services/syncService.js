const pool = require('../config/postgresql');
const { getDb } = require('../config/mongodb');

// ============================================================
// REGLAS DE TRANSFORMACION DE DATOS
// ============================================================
const transformationRules = {
    // Regla: PostgreSQL (Relacional) -> MongoDB (Documento)
    pacienteToDocument: (paciente, diagnosticos, prescripciones, citas) => ({
        _type: 'paciente_completo',
        postgres_id: paciente.id,
        datos_personales: {
            cedula: paciente.cedula,
            nombre_completo: `${paciente.nombre} ${paciente.apellido}`,
            nombre: paciente.nombre,
            apellido: paciente.apellido,
            fecha_nacimiento: paciente.fecha_nacimiento,
            genero: paciente.genero,
            edad: calcularEdad(paciente.fecha_nacimiento)
        },
        contacto: {
            telefono: paciente.telefono,
            direccion: paciente.direccion,
            emergencia: {
                contacto: paciente.contacto_emergencia,
                telefono: paciente.telefono_emergencia
            }
        },
        estado_clinico: {
            estado: paciente.estado,
            fecha_ingreso: paciente.fecha_ingreso,
            diagnosticos: diagnosticos || [],
            prescripciones_activas: prescripciones || []
        },
        historial_citas: citas || [],
        metadata: {
            created_at: paciente.created_at,
            updated_at: paciente.updated_at,
            synced_at: new Date(),
            source: 'postgresql'
        }
    }),

    // Regla: MongoDB (Documento) -> PostgreSQL (Relacional)
    documentToPaciente: (doc) => ({
        cedula: doc.datos_personales?.cedula || doc.cedula,
        nombre: doc.datos_personales?.nombre || doc.nombre,
        apellido: doc.datos_personales?.apellido || doc.apellido,
        fecha_nacimiento: doc.datos_personales?.fecha_nacimiento || doc.fecha_nacimiento,
        genero: doc.datos_personales?.genero || doc.genero,
        telefono: doc.contacto?.telefono || doc.telefono,
        direccion: doc.contacto?.direccion || doc.direccion,
        contacto_emergencia: doc.contacto?.emergencia?.contacto || doc.contacto_emergencia,
        telefono_emergencia: doc.contacto?.emergencia?.telefono || doc.telefono_emergencia,
        estado: doc.estado_clinico?.estado || doc.estado || 'Activo',
        observaciones: doc.observaciones
    }),

    // Regla: Sesion de Terapia MongoDB -> Formato estructurado
    sesionToDocument: (sesion) => ({
        _type: 'sesion_terapia',
        paciente_id: sesion.paciente_id,
        paciente_nombre: sesion.paciente_nombre,
        medico_id: sesion.medico_id,
        tipo_terapia: sesion.tipo_terapia,
        fecha: sesion.fecha,
        duracion_minutos: sesion.duracion_minutos,
        contenido_clinico: {
            notas: sesion.notas_clinicas,
            objetivos: sesion.objetivos || [],
            tecnicas: sesion.tecnicas_utilizadas || [],
            progreso: sesion.progreso
        },
        evaluacion: {
            estado_emocional: sesion.estado_emocional,
            proximos_pasos: sesion.proximos_pasos
        },
        metadata: {
            created_at: sesion.created_at,
            updated_at: sesion.updated_at
        }
    })
};

function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return null;
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    return edad;
}

// ============================================================
// SERVICIO DE SINCRONIZACION
// ============================================================
const syncService = {

    // ========== POSTGRESQL -> MONGODB ==========

    // Sincronizar todos los pacientes con datos completos
    async syncPacientesToMongo() {
        const startTime = Date.now();
        let procesados = 0, exitosos = 0, fallidos = 0;
        const errores = [];

        try {
            const db = getDb();

            // Obtener pacientes con todos sus datos relacionados
            const pacientes = await pool.query('SELECT * FROM pacientes ORDER BY id');

            for (const paciente of pacientes.rows) {
                try {
                    // Obtener diagnosticos del paciente
                    const diagnosticos = await pool.query(`
                        SELECT d.codigo_cie10, d.nombre, d.categoria, pd.fecha_diagnostico, pd.notas,
                               pm.nombre as medico_nombre, pm.apellido as medico_apellido
                        FROM paciente_diagnostico pd
                        JOIN diagnosticos d ON pd.diagnostico_id = d.id
                        JOIN personal_medico pm ON pd.medico_id = pm.id
                        WHERE pd.paciente_id = $1
                    `, [paciente.id]);

                    // Obtener prescripciones activas
                    const prescripciones = await pool.query(`
                        SELECT m.nombre_comercial, m.nombre_generico, p.dosis, p.frecuencia,
                               p.fecha_inicio, p.instrucciones, pm.nombre as medico_nombre
                        FROM prescripciones p
                        JOIN medicamentos m ON p.medicamento_id = m.id
                        JOIN personal_medico pm ON p.medico_id = pm.id
                        WHERE p.paciente_id = $1 AND p.activo = true
                    `, [paciente.id]);

                    // Obtener citas
                    const citas = await pool.query(`
                        SELECT c.fecha_hora, c.tipo_consulta, c.estado, c.motivo,
                               pm.nombre as medico_nombre, pm.apellido as medico_apellido
                        FROM citas c
                        JOIN personal_medico pm ON c.medico_id = pm.id
                        WHERE c.paciente_id = $1
                        ORDER BY c.fecha_hora DESC LIMIT 10
                    `, [paciente.id]);

                    // Transformar a documento MongoDB
                    const documento = transformationRules.pacienteToDocument(
                        paciente,
                        diagnosticos.rows,
                        prescripciones.rows,
                        citas.rows
                    );

                    // Insertar/Actualizar en MongoDB
                    await db.collection('pacientes_completos').updateOne(
                        { postgres_id: paciente.id },
                        { $set: documento },
                        { upsert: true }
                    );

                    exitosos++;
                } catch (err) {
                    fallidos++;
                    errores.push({ paciente_id: paciente.id, error: err.message });
                }
                procesados++;
            }

            const duracion = Math.round((Date.now() - startTime) / 1000);
            await this.logSync('PostgreSQL_a_MongoDB', 'pacientes_completos', procesados, exitosos, fallidos, duracion, errores);

            return {
                success: true,
                procesados,
                exitosos,
                fallidos,
                duracion_segundos: duracion,
                errores: errores.length > 0 ? errores : null
            };
        } catch (error) {
            console.error('Error en sincronizacion PG->Mongo:', error);
            throw error;
        }
    },

    // Sincronizar medicos a MongoDB
    async syncMedicosToMongo() {
        const startTime = Date.now();
        try {
            const db = getDb();
            const medicos = await pool.query(`
                SELECT pm.*,
                    COUNT(DISTINCT c.id) as total_citas,
                    COUNT(DISTINCT p.id) as total_prescripciones
                FROM personal_medico pm
                LEFT JOIN citas c ON pm.id = c.medico_id
                LEFT JOIN prescripciones p ON pm.id = p.medico_id
                GROUP BY pm.id
            `);

            for (const medico of medicos.rows) {
                await db.collection('medicos_sync').updateOne(
                    { postgres_id: medico.id },
                    {
                        $set: {
                            ...medico,
                            postgres_id: medico.id,
                            nombre_completo: `Dr. ${medico.nombre} ${medico.apellido}`,
                            estadisticas: {
                                total_citas: parseInt(medico.total_citas),
                                total_prescripciones: parseInt(medico.total_prescripciones)
                            },
                            synced_at: new Date()
                        }
                    },
                    { upsert: true }
                );
            }

            const duracion = Math.round((Date.now() - startTime) / 1000);
            await this.logSync('PostgreSQL_a_MongoDB', 'medicos', medicos.rows.length, medicos.rows.length, 0, duracion);

            return { success: true, count: medicos.rows.length, duracion_segundos: duracion };
        } catch (error) {
            console.error('Error sincronizando medicos:', error);
            throw error;
        }
    },

    // ========== MONGODB -> POSTGRESQL ==========

    // Sincronizar sesiones de MongoDB a PostgreSQL (crear resumen)
    async syncSesionesToPostgres() {
        const startTime = Date.now();
        let procesados = 0, exitosos = 0, fallidos = 0;

        try {
            const db = getDb();
            const sesiones = await db.collection('sesiones_terapia').find({}).toArray();

            // Crear tabla temporal de resumen si no existe
            await pool.query(`
                CREATE TABLE IF NOT EXISTS resumen_sesiones_mongo (
                    id SERIAL PRIMARY KEY,
                    mongo_id VARCHAR(50) UNIQUE,
                    paciente_id INT,
                    paciente_nombre VARCHAR(200),
                    medico_id INT,
                    tipo_terapia VARCHAR(100),
                    fecha TIMESTAMP,
                    duracion_minutos INT,
                    estado_emocional VARCHAR(50),
                    tiene_notas BOOLEAN,
                    synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);

            for (const sesion of sesiones) {
                try {
                    await pool.query(`
                        INSERT INTO resumen_sesiones_mongo
                        (mongo_id, paciente_id, paciente_nombre, medico_id, tipo_terapia, fecha, duracion_minutos, estado_emocional, tiene_notas, synced_at)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
                        ON CONFLICT (mongo_id) DO UPDATE SET
                            paciente_nombre = EXCLUDED.paciente_nombre,
                            tipo_terapia = EXCLUDED.tipo_terapia,
                            fecha = EXCLUDED.fecha,
                            duracion_minutos = EXCLUDED.duracion_minutos,
                            estado_emocional = EXCLUDED.estado_emocional,
                            tiene_notas = EXCLUDED.tiene_notas,
                            synced_at = CURRENT_TIMESTAMP
                    `, [
                        sesion._id.toString(),
                        sesion.paciente_id,
                        sesion.paciente_nombre,
                        sesion.medico_id,
                        sesion.tipo_terapia,
                        sesion.fecha,
                        sesion.duracion_minutos,
                        sesion.estado_emocional,
                        !!sesion.notas_clinicas
                    ]);
                    exitosos++;
                } catch (err) {
                    fallidos++;
                }
                procesados++;
            }

            const duracion = Math.round((Date.now() - startTime) / 1000);
            await this.logSync('MongoDB_a_PostgreSQL', 'sesiones_resumen', procesados, exitosos, fallidos, duracion);

            return { success: true, procesados, exitosos, fallidos, duracion_segundos: duracion };
        } catch (error) {
            console.error('Error sincronizando sesiones a PG:', error);
            throw error;
        }
    },

    // ========== SINCRONIZACION BIDIRECCIONAL ==========

    async syncBidirectional() {
        const resultados = {
            pg_to_mongo: {},
            mongo_to_pg: {},
            timestamp: new Date()
        };

        try {
            // PostgreSQL -> MongoDB
            resultados.pg_to_mongo.pacientes = await this.syncPacientesToMongo();
            resultados.pg_to_mongo.medicos = await this.syncMedicosToMongo();

            // MongoDB -> PostgreSQL
            resultados.mongo_to_pg.sesiones = await this.syncSesionesToPostgres();

            return { success: true, resultados };
        } catch (error) {
            return { success: false, error: error.message, resultados };
        }
    },

    // ========== MANEJO DE CONFLICTOS ==========

    async resolveConflict(entidad, id, strategy = 'ultima_actualizacion') {
        // Estrategias: 'ultima_actualizacion', 'prioridad_postgres', 'prioridad_mongo'
        try {
            const db = getDb();

            if (strategy === 'prioridad_postgres') {
                // PostgreSQL tiene prioridad - sobrescribir MongoDB
                const pgData = await pool.query(`SELECT * FROM ${entidad} WHERE id = $1`, [id]);
                if (pgData.rows.length > 0) {
                    await db.collection(`${entidad}_sync`).updateOne(
                        { postgres_id: id },
                        { $set: { ...pgData.rows[0], synced_at: new Date(), conflict_resolved: true } },
                        { upsert: true }
                    );
                }
            } else if (strategy === 'prioridad_mongo') {
                // MongoDB tiene prioridad - actualizar PostgreSQL
                const mongoData = await db.collection(`${entidad}_sync`).findOne({ postgres_id: id });
                if (mongoData) {
                    const transformed = transformationRules.documentToPaciente(mongoData);
                    await pool.query(`
                        UPDATE pacientes SET
                            nombre = $1, apellido = $2, telefono = $3, direccion = $4, estado = $5
                        WHERE id = $6
                    `, [transformed.nombre, transformed.apellido, transformed.telefono, transformed.direccion, transformed.estado, id]);
                }
            }
            // ultima_actualizacion compara timestamps y usa el mas reciente

            return { success: true, strategy, entidad, id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // ========== LOGS DE SINCRONIZACION ==========

    async logSync(tipo, entidad, procesados, exitosos, fallidos, duracion, errores = []) {
        try {
            await pool.query(`
                INSERT INTO logs_sincronizacion
                (tipo_sincronizacion, entidad, registros_procesados, registros_exitosos, registros_fallidos, estado, mensaje, fecha_fin, duracion_segundos)
                VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, $8)
            `, [
                tipo,
                entidad,
                procesados,
                exitosos,
                fallidos,
                fallidos === 0 ? 'Completado' : 'Completado con errores',
                errores.length > 0 ? JSON.stringify(errores.slice(0, 5)) : null,
                duracion
            ]);
        } catch (error) {
            console.error('Error registrando log:', error);
        }
    },

    async getSyncHistory(limit = 50) {
        try {
            const result = await pool.query(`
                SELECT * FROM logs_sincronizacion
                ORDER BY fecha_inicio DESC
                LIMIT $1
            `, [limit]);
            return result.rows;
        } catch (error) {
            console.error('Error obteniendo historial:', error);
            return [];
        }
    },

    // ========== ESTADISTICAS DE SINCRONIZACION ==========

    async getSyncStats() {
        try {
            const db = getDb();

            const [pgPacientes, pgMedicos, mongoPacientes, mongoSesiones, lastSync] = await Promise.all([
                pool.query('SELECT COUNT(*) as count FROM pacientes'),
                pool.query('SELECT COUNT(*) as count FROM personal_medico'),
                db.collection('pacientes_completos').countDocuments(),
                db.collection('sesiones_terapia').countDocuments(),
                pool.query('SELECT * FROM logs_sincronizacion ORDER BY fecha_inicio DESC LIMIT 1')
            ]);

            return {
                postgresql: {
                    pacientes: parseInt(pgPacientes.rows[0].count),
                    medicos: parseInt(pgMedicos.rows[0].count)
                },
                mongodb: {
                    pacientes_sync: mongoPacientes,
                    sesiones_terapia: mongoSesiones
                },
                ultima_sincronizacion: lastSync.rows[0] || null
            };
        } catch (error) {
            console.error('Error obteniendo stats:', error);
            return null;
        }
    }
};

module.exports = syncService;
