const { getDb } = require('../config/mongodb');
const pool = require('../config/postgresql');

const sesionesController = {
    // Obtener todas las sesiones de un paciente
    async getByPaciente(req, res) {
        try {
            const { pacienteId } = req.params;
            const db = getDb();
            const sesiones = await db.collection('sesiones_terapia')
                .find({ paciente_id: parseInt(pacienteId) })
                .sort({ fecha: -1 })
                .toArray();
            res.json(sesiones);
        } catch (error) {
            console.error('Error al obtener sesiones:', error);
            res.status(500).json({ error: 'Error al obtener sesiones' });
        }
    },

    // Obtener sesión por ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const db = getDb();
            const { ObjectId } = require('mongodb');
            const sesion = await db.collection('sesiones_terapia').findOne({ _id: new ObjectId(id) });

            if (!sesion) {
                return res.status(404).json({ error: 'Sesión no encontrada' });
            }
            res.json(sesion);
        } catch (error) {
            console.error('Error al obtener sesión:', error);
            res.status(500).json({ error: 'Error al obtener sesión' });
        }
    },

    // Crear sesión de terapia
    async create(req, res) {
        try {
            const { paciente_id, medico_id, tipo_terapia, fecha, duracion_minutos,
                    notas_clinicas, objetivos, progreso, tecnicas_utilizadas,
                    estado_emocional, proximos_pasos } = req.body;

            // Verificar que el paciente existe
            const paciente = await pool.query('SELECT id, nombre, apellido FROM pacientes WHERE id = $1', [paciente_id]);
            if (paciente.rows.length === 0) {
                return res.status(404).json({ error: 'Paciente no encontrado' });
            }

            const db = getDb();
            const sesion = {
                paciente_id: parseInt(paciente_id),
                paciente_nombre: `${paciente.rows[0].nombre} ${paciente.rows[0].apellido}`,
                medico_id: parseInt(medico_id),
                tipo_terapia,
                fecha: new Date(fecha),
                duracion_minutos: parseInt(duracion_minutos) || 45,
                notas_clinicas,
                objetivos: objetivos || [],
                progreso,
                tecnicas_utilizadas: tecnicas_utilizadas || [],
                estado_emocional,
                proximos_pasos,
                created_at: new Date(),
                updated_at: new Date()
            };

            const result = await db.collection('sesiones_terapia').insertOne(sesion);
            res.status(201).json({ ...sesion, _id: result.insertedId });
        } catch (error) {
            console.error('Error al crear sesión:', error);
            res.status(500).json({ error: 'Error al crear sesión' });
        }
    },

    // Actualizar sesión
    async update(req, res) {
        try {
            const { id } = req.params;
            const { ObjectId } = require('mongodb');
            const db = getDb();

            const updateData = { ...req.body, updated_at: new Date() };
            delete updateData._id;

            const result = await db.collection('sesiones_terapia').findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $set: updateData },
                { returnDocument: 'after' }
            );

            if (!result) {
                return res.status(404).json({ error: 'Sesión no encontrada' });
            }
            res.json(result);
        } catch (error) {
            console.error('Error al actualizar sesión:', error);
            res.status(500).json({ error: 'Error al actualizar sesión' });
        }
    },

    // Eliminar sesión
    async delete(req, res) {
        try {
            const { id } = req.params;
            const { ObjectId } = require('mongodb');
            const db = getDb();

            const result = await db.collection('sesiones_terapia').deleteOne({ _id: new ObjectId(id) });

            if (result.deletedCount === 0) {
                return res.status(404).json({ error: 'Sesión no encontrada' });
            }
            res.json({ message: 'Sesión eliminada correctamente' });
        } catch (error) {
            console.error('Error al eliminar sesión:', error);
            res.status(500).json({ error: 'Error al eliminar sesión' });
        }
    },

    // Obtener todas las sesiones
    async getAll(req, res) {
        try {
            const db = getDb();
            const sesiones = await db.collection('sesiones_terapia')
                .find({})
                .sort({ fecha: -1 })
                .limit(100)
                .toArray();
            res.json(sesiones);
        } catch (error) {
            console.error('Error al obtener sesiones:', error);
            res.status(500).json({ error: 'Error al obtener sesiones' });
        }
    }
};

module.exports = sesionesController;
