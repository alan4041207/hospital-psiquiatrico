const pool = require('../config/postgresql');
const { getDb } = require('../config/mongodb');

const pacientesController = {
    // Obtener todos los pacientes
    async getAll(req, res) {
        try {
            const result = await pool.query(`
                SELECT p.*,
                    COALESCE(json_agg(DISTINCT d.nombre) FILTER (WHERE d.id IS NOT NULL), '[]') as diagnosticos
                FROM pacientes p
                LEFT JOIN paciente_diagnostico pd ON p.id = pd.paciente_id
                LEFT JOIN diagnosticos d ON pd.diagnostico_id = d.id
                GROUP BY p.id
                ORDER BY p.created_at DESC
            `);
            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener pacientes:', error);
            res.status(500).json({ error: 'Error al obtener pacientes' });
        }
    },

    // Obtener paciente por ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const result = await pool.query(`
                SELECT p.*,
                    COALESCE(json_agg(json_build_object(
                        'id', d.id,
                        'nombre', d.nombre,
                        'codigo_cie10', d.codigo_cie10,
                        'fecha_diagnostico', pd.fecha_diagnostico
                    )) FILTER (WHERE d.id IS NOT NULL), '[]') as diagnosticos
                FROM pacientes p
                LEFT JOIN paciente_diagnostico pd ON p.id = pd.paciente_id
                LEFT JOIN diagnosticos d ON pd.diagnostico_id = d.id
                WHERE p.id = $1
                GROUP BY p.id
            `, [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Paciente no encontrado' });
            }
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Error al obtener paciente:', error);
            res.status(500).json({ error: 'Error al obtener paciente' });
        }
    },

    // Crear paciente
    async create(req, res) {
        try {
            const { cedula, nombre, apellido, fecha_nacimiento, genero, telefono,
                    direccion, contacto_emergencia, telefono_emergencia, observaciones } = req.body;

            const result = await pool.query(`
                INSERT INTO pacientes (cedula, nombre, apellido, fecha_nacimiento, genero,
                    telefono, direccion, contacto_emergencia, telefono_emergencia, observaciones)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                RETURNING *
            `, [cedula, nombre, apellido, fecha_nacimiento, genero, telefono,
                direccion, contacto_emergencia, telefono_emergencia, observaciones]);

            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Error al crear paciente:', error);
            if (error.code === '23505') {
                return res.status(400).json({ error: 'Ya existe un paciente con esa cédula' });
            }
            res.status(500).json({ error: 'Error al crear paciente' });
        }
    },

    // Actualizar paciente
    async update(req, res) {
        try {
            const { id } = req.params;
            const { cedula, nombre, apellido, fecha_nacimiento, genero, telefono,
                    direccion, contacto_emergencia, telefono_emergencia, estado, observaciones } = req.body;

            const result = await pool.query(`
                UPDATE pacientes
                SET cedula = $1, nombre = $2, apellido = $3, fecha_nacimiento = $4,
                    genero = $5, telefono = $6, direccion = $7, contacto_emergencia = $8,
                    telefono_emergencia = $9, estado = $10, observaciones = $11
                WHERE id = $12
                RETURNING *
            `, [cedula, nombre, apellido, fecha_nacimiento, genero, telefono,
                direccion, contacto_emergencia, telefono_emergencia, estado, observaciones, id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Paciente no encontrado' });
            }
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Error al actualizar paciente:', error);
            res.status(500).json({ error: 'Error al actualizar paciente' });
        }
    },

    // Eliminar paciente
    async delete(req, res) {
        try {
            const { id } = req.params;
            const result = await pool.query('DELETE FROM pacientes WHERE id = $1 RETURNING *', [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Paciente no encontrado' });
            }
            res.json({ message: 'Paciente eliminado correctamente' });
        } catch (error) {
            console.error('Error al eliminar paciente:', error);
            res.status(500).json({ error: 'Error al eliminar paciente' });
        }
    }
};

module.exports = pacientesController;
