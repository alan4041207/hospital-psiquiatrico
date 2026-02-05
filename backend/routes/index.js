const express = require('express');
const router = express.Router();

const pacientesController = require('../controllers/pacientesController');
const sesionesController = require('../controllers/sesionesController');
const syncService = require('../services/syncService');
const autoSyncService = require('../services/autoSyncService');
const pool = require('../config/postgresql');
const { getDb } = require('../config/mongodb');

// ==================== PACIENTES ====================

/**
 * @swagger
 * /pacientes:
 *   get:
 *     summary: Obtener todos los pacientes
 *     tags: [Pacientes]
 *     responses:
 *       200:
 *         description: Lista de pacientes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Paciente'
 */
router.get('/pacientes', pacientesController.getAll);

/**
 * @swagger
 * /pacientes/{id}:
 *   get:
 *     summary: Obtener paciente por ID
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *     responses:
 *       200:
 *         description: Datos del paciente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paciente'
 *       404:
 *         description: Paciente no encontrado
 */
router.get('/pacientes/:id', pacientesController.getById);

/**
 * @swagger
 * /pacientes:
 *   post:
 *     summary: Crear nuevo paciente
 *     tags: [Pacientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Paciente'
 *     responses:
 *       201:
 *         description: Paciente creado exitosamente
 *       500:
 *         description: Error al crear paciente
 */
router.post('/pacientes', pacientesController.create);

/**
 * @swagger
 * /pacientes/{id}:
 *   put:
 *     summary: Actualizar paciente
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Paciente'
 *     responses:
 *       200:
 *         description: Paciente actualizado
 *       404:
 *         description: Paciente no encontrado
 */
router.put('/pacientes/:id', pacientesController.update);

/**
 * @swagger
 * /pacientes/{id}:
 *   delete:
 *     summary: Eliminar paciente
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Paciente eliminado
 *       404:
 *         description: Paciente no encontrado
 */
router.delete('/pacientes/:id', pacientesController.delete);

// ==================== SESIONES DE TERAPIA (MongoDB) ====================

/**
 * @swagger
 * /sesiones:
 *   get:
 *     summary: Obtener todas las sesiones de terapia
 *     tags: [Sesiones]
 *     description: Datos almacenados en MongoDB
 *     responses:
 *       200:
 *         description: Lista de sesiones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SesionTerapia'
 */
router.get('/sesiones', sesionesController.getAll);

/**
 * @swagger
 * /sesiones/paciente/{pacienteId}:
 *   get:
 *     summary: Obtener sesiones por paciente
 *     tags: [Sesiones]
 *     parameters:
 *       - in: path
 *         name: pacienteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Sesiones del paciente
 */
router.get('/sesiones/paciente/:pacienteId', sesionesController.getByPaciente);

/**
 * @swagger
 * /sesiones/{id}:
 *   get:
 *     summary: Obtener sesion por ID
 *     tags: [Sesiones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId de MongoDB
 *     responses:
 *       200:
 *         description: Datos de la sesion
 *       404:
 *         description: Sesion no encontrada
 */
router.get('/sesiones/:id', sesionesController.getById);

/**
 * @swagger
 * /sesiones:
 *   post:
 *     summary: Crear nueva sesion de terapia
 *     tags: [Sesiones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SesionTerapia'
 *     responses:
 *       201:
 *         description: Sesion creada
 */
router.post('/sesiones', sesionesController.create);

/**
 * @swagger
 * /sesiones/{id}:
 *   put:
 *     summary: Actualizar sesion
 *     tags: [Sesiones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SesionTerapia'
 *     responses:
 *       200:
 *         description: Sesion actualizada
 */
router.put('/sesiones/:id', sesionesController.update);

/**
 * @swagger
 * /sesiones/{id}:
 *   delete:
 *     summary: Eliminar sesion
 *     tags: [Sesiones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sesion eliminada
 */
router.delete('/sesiones/:id', sesionesController.delete);

// ==================== PERSONAL MÉDICO ====================

/**
 * @swagger
 * /medicos:
 *   get:
 *     summary: Obtener todo el personal medico
 *     tags: [Medicos]
 *     responses:
 *       200:
 *         description: Lista de medicos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Medico'
 */
router.get('/medicos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM personal_medico ORDER BY apellido');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener médicos' });
    }
});

/**
 * @swagger
 * /medicos/{id}:
 *   get:
 *     summary: Obtener medico por ID
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos del medico
 *       404:
 *         description: Medico no encontrado
 */
router.get('/medicos/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM personal_medico WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Médico no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener médico' });
    }
});

/**
 * @swagger
 * /medicos:
 *   post:
 *     summary: Crear nuevo medico
 *     tags: [Medicos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Medico'
 *     responses:
 *       201:
 *         description: Medico creado
 */
router.post('/medicos', async (req, res) => {
    try {
        const { cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email } = req.body;
        const result = await pool.query(`
            INSERT INTO personal_medico (cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email)
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
        `, [cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear médico' });
    }
});

/**
 * @swagger
 * /medicos/{id}:
 *   put:
 *     summary: Actualizar medico
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Medico'
 *     responses:
 *       200:
 *         description: Medico actualizado
 */
router.put('/medicos/:id', async (req, res) => {
    try {
        const { cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email, estado } = req.body;
        const result = await pool.query(`
            UPDATE personal_medico SET cedula=$1, nombre=$2, apellido=$3, especialidad=$4,
            licencia_profesional=$5, telefono=$6, email=$7, estado=$8 WHERE id=$9 RETURNING *
        `, [cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email, estado, req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Médico no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar médico' });
    }
});

/**
 * @swagger
 * /medicos/{id}:
 *   delete:
 *     summary: Eliminar medico
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Medico eliminado
 */
router.delete('/medicos/:id', async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM personal_medico WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Médico no encontrado' });
        }
        res.json({ message: 'Médico eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar médico' });
    }
});

// ==================== DIAGNÓSTICOS ====================

/**
 * @swagger
 * /diagnosticos:
 *   get:
 *     summary: Obtener catalogo de diagnosticos CIE-10
 *     tags: [Diagnosticos]
 *     responses:
 *       200:
 *         description: Lista de diagnosticos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Diagnostico'
 */
router.get('/diagnosticos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM diagnosticos ORDER BY nombre');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener diagnósticos' });
    }
});

/**
 * @swagger
 * /diagnosticos:
 *   post:
 *     summary: Crear nuevo diagnostico
 *     tags: [Diagnosticos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Diagnostico'
 *     responses:
 *       201:
 *         description: Diagnostico creado
 */
router.post('/diagnosticos', async (req, res) => {
    try {
        const { codigo_cie10, nombre, descripcion, categoria } = req.body;
        const result = await pool.query(`
            INSERT INTO diagnosticos (codigo_cie10, nombre, descripcion, categoria)
            VALUES ($1, $2, $3, $4) RETURNING *
        `, [codigo_cie10, nombre, descripcion, categoria]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear diagnóstico' });
    }
});

// ==================== CITAS ====================

/**
 * @swagger
 * /citas:
 *   get:
 *     summary: Obtener todas las citas
 *     tags: [Citas]
 *     responses:
 *       200:
 *         description: Lista de citas con datos de paciente y medico
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Cita'
 */
router.get('/citas', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, p.nombre as paciente_nombre, p.apellido as paciente_apellido,
                   m.nombre as medico_nombre, m.apellido as medico_apellido
            FROM citas c
            JOIN pacientes p ON c.paciente_id = p.id
            JOIN personal_medico m ON c.medico_id = m.id
            ORDER BY c.fecha_hora DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener citas' });
    }
});

/**
 * @swagger
 * /citas:
 *   post:
 *     summary: Crear nueva cita
 *     tags: [Citas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Cita'
 *     responses:
 *       201:
 *         description: Cita creada
 */
router.post('/citas', async (req, res) => {
    try {
        const { paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos, motivo } = req.body;
        const result = await pool.query(`
            INSERT INTO citas (paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos, motivo)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
        `, [paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos || 45, motivo]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear cita' });
    }
});

/**
 * @swagger
 * /citas/{id}:
 *   put:
 *     summary: Actualizar cita
 *     tags: [Citas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Cita'
 *     responses:
 *       200:
 *         description: Cita actualizada
 */
router.put('/citas/:id', async (req, res) => {
    try {
        const { paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos, estado, motivo, observaciones } = req.body;
        const result = await pool.query(`
            UPDATE citas SET paciente_id=$1, medico_id=$2, fecha_hora=$3, tipo_consulta=$4,
            duracion_minutos=$5, estado=$6, motivo=$7, observaciones=$8 WHERE id=$9 RETURNING *
        `, [paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos, estado, motivo, observaciones, req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar cita' });
    }
});

/**
 * @swagger
 * /citas/{id}:
 *   delete:
 *     summary: Eliminar cita
 *     tags: [Citas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cita eliminada
 */
router.delete('/citas/:id', async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM citas WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json({ message: 'Cita eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar cita' });
    }
});

// ==================== MEDICAMENTOS ====================

/**
 * @swagger
 * /medicamentos:
 *   get:
 *     summary: Obtener catalogo de medicamentos
 *     tags: [Medicamentos]
 *     responses:
 *       200:
 *         description: Lista de medicamentos psiquiatricos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Medicamento'
 */
router.get('/medicamentos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM medicamentos ORDER BY nombre_comercial');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener medicamentos' });
    }
});

/**
 * @swagger
 * /medicamentos:
 *   post:
 *     summary: Crear nuevo medicamento
 *     tags: [Medicamentos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Medicamento'
 *     responses:
 *       201:
 *         description: Medicamento creado
 */
router.post('/medicamentos', async (req, res) => {
    try {
        const { nombre_comercial, nombre_generico, presentacion, dosis_estandar, tipo, contraindicaciones, efectos_secundarios } = req.body;
        const result = await pool.query(`
            INSERT INTO medicamentos (nombre_comercial, nombre_generico, presentacion, dosis_estandar, tipo, contraindicaciones, efectos_secundarios)
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
        `, [nombre_comercial, nombre_generico, presentacion, dosis_estandar, tipo, contraindicaciones, efectos_secundarios]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear medicamento' });
    }
});

// ==================== PRESCRIPCIONES ====================

/**
 * @swagger
 * /prescripciones:
 *   get:
 *     summary: Obtener todas las prescripciones
 *     tags: [Prescripciones]
 *     responses:
 *       200:
 *         description: Lista de prescripciones con datos relacionados
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Prescripcion'
 */
router.get('/prescripciones', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT pr.*, p.nombre as paciente_nombre, p.apellido as paciente_apellido,
                   m.nombre_comercial as medicamento_nombre, med.nombre as medico_nombre
            FROM prescripciones pr
            JOIN pacientes p ON pr.paciente_id = p.id
            JOIN medicamentos m ON pr.medicamento_id = m.id
            JOIN personal_medico med ON pr.medico_id = med.id
            ORDER BY pr.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener prescripciones' });
    }
});

/**
 * @swagger
 * /prescripciones/paciente/{pacienteId}:
 *   get:
 *     summary: Obtener prescripciones por paciente
 *     tags: [Prescripciones]
 *     parameters:
 *       - in: path
 *         name: pacienteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Prescripciones del paciente
 */
router.get('/prescripciones/paciente/:pacienteId', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT pr.*, m.nombre_comercial as medicamento_nombre, m.nombre_generico,
                   med.nombre as medico_nombre, med.apellido as medico_apellido
            FROM prescripciones pr
            JOIN medicamentos m ON pr.medicamento_id = m.id
            JOIN personal_medico med ON pr.medico_id = med.id
            WHERE pr.paciente_id = $1
            ORDER BY pr.created_at DESC
        `, [req.params.pacienteId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener prescripciones' });
    }
});

/**
 * @swagger
 * /prescripciones:
 *   post:
 *     summary: Crear nueva prescripcion
 *     tags: [Prescripciones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Prescripcion'
 *     responses:
 *       201:
 *         description: Prescripcion creada
 */
router.post('/prescripciones', async (req, res) => {
    try {
        const { paciente_id, medico_id, medicamento_id, dosis, frecuencia, via_administracion, fecha_inicio, fecha_fin, instrucciones } = req.body;
        const result = await pool.query(`
            INSERT INTO prescripciones (paciente_id, medico_id, medicamento_id, dosis, frecuencia, via_administracion, fecha_inicio, fecha_fin, instrucciones)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        `, [paciente_id, medico_id, medicamento_id, dosis, frecuencia, via_administracion || 'Oral', fecha_inicio, fecha_fin, instrucciones]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear prescripción' });
    }
});

// ==================== ESTADÍSTICAS ====================

/**
 * @swagger
 * /estadisticas:
 *   get:
 *     summary: Obtener estadisticas del dashboard
 *     tags: [Estadisticas]
 *     responses:
 *       200:
 *         description: Metricas generales del sistema
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Estadisticas'
 */
router.get('/estadisticas', async (req, res) => {
    try {
        const pacientes = await pool.query('SELECT COUNT(*) as total FROM pacientes WHERE estado = $1', ['Activo']);
        const medicos = await pool.query('SELECT COUNT(*) as total FROM personal_medico WHERE estado = $1', ['Activo']);
        const citasHoy = await pool.query(`SELECT COUNT(*) as total FROM citas WHERE DATE(fecha_hora) = CURRENT_DATE`);
        const db = getDb();
        const sesionesCount = await db.collection('sesiones_terapia').countDocuments();

        res.json({
            pacientes_activos: parseInt(pacientes.rows[0].total),
            medicos_activos: parseInt(medicos.rows[0].total),
            citas_hoy: parseInt(citasHoy.rows[0].total),
            sesiones_totales: sesionesCount
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
});

// ==================== SINCRONIZACION Y TRANSFORMACION ====================

/**
 * @swagger
 * /sync/pg-to-mongo/pacientes:
 *   post:
 *     summary: Sincronizar pacientes de PostgreSQL a MongoDB
 *     tags: [Sincronizacion]
 *     description: |
 *       Transforma datos relacionales a documentos JSON estructurados.
 *       Incluye diagnosticos, prescripciones y citas de cada paciente.
 *     responses:
 *       200:
 *         description: Resultado de sincronizacion
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SyncResult'
 */
router.post('/sync/pg-to-mongo/pacientes', async (req, res) => {
    try {
        const result = await syncService.syncPacientesToMongo();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error en sincronizacion', details: error.message });
    }
});

/**
 * @swagger
 * /sync/pg-to-mongo/medicos:
 *   post:
 *     summary: Sincronizar medicos de PostgreSQL a MongoDB
 *     tags: [Sincronizacion]
 *     responses:
 *       200:
 *         description: Resultado de sincronizacion
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SyncResult'
 */
router.post('/sync/pg-to-mongo/medicos', async (req, res) => {
    try {
        const result = await syncService.syncMedicosToMongo();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error en sincronizacion', details: error.message });
    }
});

/**
 * @swagger
 * /sync/mongo-to-pg/sesiones:
 *   post:
 *     summary: Sincronizar sesiones de MongoDB a PostgreSQL
 *     tags: [Sincronizacion]
 *     description: |
 *       Transforma documentos JSON a tablas relacionales.
 *       Crea un resumen de sesiones en PostgreSQL.
 *     responses:
 *       200:
 *         description: Resultado de sincronizacion
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SyncResult'
 */
router.post('/sync/mongo-to-pg/sesiones', async (req, res) => {
    try {
        const result = await syncService.syncSesionesToPostgres();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error en sincronizacion', details: error.message });
    }
});

/**
 * @swagger
 * /sync/bidirectional:
 *   post:
 *     summary: Sincronizacion bidireccional completa
 *     tags: [Sincronizacion]
 *     description: |
 *       Ejecuta sincronizacion en ambas direcciones:
 *       - PostgreSQL -> MongoDB (pacientes y medicos)
 *       - MongoDB -> PostgreSQL (sesiones)
 *     responses:
 *       200:
 *         description: Resultados de todas las sincronizaciones
 */
router.post('/sync/bidirectional', async (req, res) => {
    try {
        const result = await syncService.syncBidirectional();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error en sincronizacion bidireccional', details: error.message });
    }
});

/**
 * @swagger
 * /sync/history:
 *   get:
 *     summary: Obtener historial de sincronizaciones
 *     tags: [Sincronizacion]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Numero de registros a retornar
 *     responses:
 *       200:
 *         description: Historial de sincronizaciones
 */
router.get('/sync/history', async (req, res) => {
    try {
        const history = await syncService.getSyncHistory(req.query.limit || 50);
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo historial' });
    }
});

/**
 * @swagger
 * /sync/stats:
 *   get:
 *     summary: Obtener estadisticas de sincronizacion
 *     tags: [Sincronizacion]
 *     responses:
 *       200:
 *         description: Estadisticas de ambas bases de datos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SyncStats'
 */
router.get('/sync/stats', async (req, res) => {
    try {
        const stats = await syncService.getSyncStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo estadisticas de sync' });
    }
});

/**
 * @swagger
 * /sync/resolve-conflict:
 *   post:
 *     summary: Resolver conflicto de sincronizacion manualmente
 *     tags: [Sincronizacion]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               entidad:
 *                 type: string
 *                 description: Nombre de la entidad (pacientes, medicos)
 *               id:
 *                 type: integer
 *                 description: ID del registro
 *               strategy:
 *                 type: string
 *                 enum: [ultima_actualizacion, prioridad_postgres, prioridad_mongo]
 *                 description: Estrategia de resolucion
 *     responses:
 *       200:
 *         description: Conflicto resuelto
 */
router.post('/sync/resolve-conflict', async (req, res) => {
    try {
        const { entidad, id, strategy } = req.body;
        const result = await syncService.resolveConflict(entidad, id, strategy);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error resolviendo conflicto' });
    }
});

/**
 * @swagger
 * /sync/mongo-data/{collection}:
 *   get:
 *     summary: Ver datos sincronizados en MongoDB
 *     tags: [Sincronizacion]
 *     parameters:
 *       - in: path
 *         name: collection
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pacientes_completos, medicos_sync, sesiones_terapia, evaluaciones_psicologicas, historial_clinico]
 *         description: Nombre de la coleccion MongoDB
 *     responses:
 *       200:
 *         description: Datos de la coleccion (max 100 documentos)
 */
router.get('/sync/mongo-data/:collection', async (req, res) => {
    try {
        const db = getDb();
        const data = await db.collection(req.params.collection).find({}).limit(100).toArray();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo datos de MongoDB' });
    }
});

// ==================== SINCRONIZACION AUTOMATICA ====================

/**
 * @swagger
 * /sync/auto/config:
 *   get:
 *     summary: Obtener configuracion de sincronizacion automatica
 *     tags: [Sincronizacion Automatica]
 *     responses:
 *       200:
 *         description: Configuracion actual
 */
router.get('/sync/auto/config', (req, res) => {
    try {
        const config = autoSyncService.getConfig();
        res.json(config);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo configuracion' });
    }
});

/**
 * @swagger
 * /sync/auto/config:
 *   put:
 *     summary: Actualizar configuracion de sincronizacion automatica
 *     tags: [Sincronizacion Automatica]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               enabled:
 *                 type: boolean
 *               intervalMinutes:
 *                 type: integer
 *               rules:
 *                 type: object
 *     responses:
 *       200:
 *         description: Configuracion actualizada
 */
router.put('/sync/auto/config', async (req, res) => {
    try {
        const config = await autoSyncService.updateConfig(req.body);
        res.json(config);
    } catch (error) {
        res.status(500).json({ error: 'Error actualizando configuracion' });
    }
});

/**
 * @swagger
 * /sync/auto/start:
 *   post:
 *     summary: Iniciar sincronizacion automatica
 *     tags: [Sincronizacion Automatica]
 *     responses:
 *       200:
 *         description: Sincronizacion iniciada
 */
router.post('/sync/auto/start', async (req, res) => {
    try {
        await autoSyncService.updateConfig({ enabled: true });
        res.json({ success: true, message: 'Sincronizacion automatica iniciada', config: autoSyncService.getConfig() });
    } catch (error) {
        res.status(500).json({ error: 'Error iniciando sincronizacion' });
    }
});

/**
 * @swagger
 * /sync/auto/stop:
 *   post:
 *     summary: Detener sincronizacion automatica
 *     tags: [Sincronizacion Automatica]
 *     responses:
 *       200:
 *         description: Sincronizacion detenida
 */
router.post('/sync/auto/stop', async (req, res) => {
    try {
        await autoSyncService.updateConfig({ enabled: false });
        res.json({ success: true, message: 'Sincronizacion automatica detenida', config: autoSyncService.getConfig() });
    } catch (error) {
        res.status(500).json({ error: 'Error deteniendo sincronizacion' });
    }
});

/**
 * @swagger
 * /sync/auto/run-now:
 *   post:
 *     summary: Ejecutar sincronizacion inmediatamente
 *     tags: [Sincronizacion Automatica]
 *     responses:
 *       200:
 *         description: Resultado de sincronizacion
 */
router.post('/sync/auto/run-now', async (req, res) => {
    try {
        const result = await autoSyncService.forceSyncNow();
        res.json({ success: true, result });
    } catch (error) {
        res.status(500).json({ error: 'Error ejecutando sincronizacion', details: error.message });
    }
});

/**
 * @swagger
 * /sync/auto/detect-conflicts:
 *   get:
 *     summary: Detectar conflictos sin resolver
 *     tags: [Sincronizacion Automatica]
 *     responses:
 *       200:
 *         description: Lista de conflictos detectados
 */
router.get('/sync/auto/detect-conflicts', async (req, res) => {
    try {
        const conflictos = await autoSyncService.manualDetectConflicts();
        res.json({ success: true, conflictos, total: conflictos.length });
    } catch (error) {
        res.status(500).json({ error: 'Error detectando conflictos', details: error.message });
    }
});

// ==================== LOGS DE CONFLICTOS ====================

/**
 * @swagger
 * /sync/logs:
 *   get:
 *     summary: Obtener logs de conflictos y sincronizaciones
 *     tags: [Logs de Conflictos]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *       - in: query
 *         name: unresolved
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Solo mostrar conflictos sin resolver
 *     responses:
 *       200:
 *         description: Lista de logs
 */
router.get('/sync/logs', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const onlyUnresolved = req.query.unresolved === 'true';
        const logs = await autoSyncService.getConflictLogs(limit, onlyUnresolved);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo logs' });
    }
});

/**
 * @swagger
 * /sync/logs:
 *   delete:
 *     summary: Limpiar todos los logs
 *     tags: [Logs de Conflictos]
 *     responses:
 *       200:
 *         description: Logs eliminados
 */
router.delete('/sync/logs', async (req, res) => {
    try {
        const result = await autoSyncService.clearLogs();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Error limpiando logs' });
    }
});

module.exports = router;
