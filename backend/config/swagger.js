const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Hospital Psiquiatrico API',
            version: '1.0.0',
            description: `
## Sistema de Gestion de Hospital Psiquiatrico

API REST para la gestion integral de un hospital psiquiatrico con integracion PostgreSQL y MongoDB.

### Caracteristicas:
- **CRUD completo** para pacientes, medicos, citas, medicamentos y prescripciones (PostgreSQL)
- **Sesiones de terapia** almacenadas en MongoDB con estructura de documentos flexible
- **Sincronizacion bidireccional** entre PostgreSQL y MongoDB
- **Transformacion de datos** entre modelos relacionales y documentales

### Bases de Datos:
- **PostgreSQL**: Datos estructurados (pacientes, medicos, citas, medicamentos)
- **MongoDB**: Datos semi-estructurados (sesiones de terapia, evaluaciones, historial clinico)
            `,
            contact: {
                name: 'UISEK - Bases de Datos Distribuidas',
                email: 'soporte@hospital.com'
            }
        },
        servers: [
            {
                url: 'http://localhost:3001/api',
                description: 'Servidor de desarrollo'
            }
        ],
        tags: [
            { name: 'Pacientes', description: 'Gestion de pacientes (PostgreSQL)' },
            { name: 'Medicos', description: 'Gestion de personal medico (PostgreSQL)' },
            { name: 'Citas', description: 'Programacion de citas (PostgreSQL)' },
            { name: 'Sesiones', description: 'Sesiones de terapia (MongoDB)' },
            { name: 'Medicamentos', description: 'Catalogo de medicamentos (PostgreSQL)' },
            { name: 'Prescripciones', description: 'Prescripciones medicas (PostgreSQL)' },
            { name: 'Diagnosticos', description: 'Catalogo CIE-10 (PostgreSQL)' },
            { name: 'Sincronizacion', description: 'Sincronizacion PostgreSQL <-> MongoDB' },
            { name: 'Estadisticas', description: 'Dashboard y metricas' }
        ],
        components: {
            schemas: {
                Paciente: {
                    type: 'object',
                    required: ['cedula', 'nombre', 'apellido', 'fecha_nacimiento'],
                    properties: {
                        id: { type: 'integer', description: 'ID unico del paciente' },
                        cedula: { type: 'string', example: '1723456789' },
                        nombre: { type: 'string', example: 'Juan' },
                        apellido: { type: 'string', example: 'Perez' },
                        fecha_nacimiento: { type: 'string', format: 'date', example: '1985-03-15' },
                        genero: { type: 'string', enum: ['Masculino', 'Femenino', 'Otro'] },
                        telefono: { type: 'string', example: '0987654321' },
                        direccion: { type: 'string', example: 'Av. 10 de Agosto, Quito' },
                        contacto_emergencia: { type: 'string', example: 'Maria Perez' },
                        telefono_emergencia: { type: 'string', example: '0987654322' },
                        estado: { type: 'string', enum: ['Activo', 'Inactivo', 'Alta'], default: 'Activo' },
                        observaciones: { type: 'string' },
                        created_at: { type: 'string', format: 'date-time' },
                        updated_at: { type: 'string', format: 'date-time' }
                    }
                },
                Medico: {
                    type: 'object',
                    required: ['cedula', 'nombre', 'apellido', 'especialidad'],
                    properties: {
                        id: { type: 'integer' },
                        cedula: { type: 'string', example: '1234567890' },
                        nombre: { type: 'string', example: 'Maria' },
                        apellido: { type: 'string', example: 'Gonzalez' },
                        especialidad: { type: 'string', enum: ['Psiquiatria', 'Psicologia Clinica', 'Neurologia', 'Psiquiatria Infantil'] },
                        licencia_profesional: { type: 'string', example: 'PSQ-2018-001' },
                        telefono: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        estado: { type: 'string', enum: ['Activo', 'Inactivo'], default: 'Activo' }
                    }
                },
                Cita: {
                    type: 'object',
                    required: ['paciente_id', 'medico_id', 'fecha_hora', 'tipo_consulta'],
                    properties: {
                        id: { type: 'integer' },
                        paciente_id: { type: 'integer' },
                        medico_id: { type: 'integer' },
                        fecha_hora: { type: 'string', format: 'date-time' },
                        tipo_consulta: { type: 'string', enum: ['Primera consulta', 'Control', 'Seguimiento', 'Urgencia', 'Evaluacion'] },
                        duracion_minutos: { type: 'integer', default: 45 },
                        estado: { type: 'string', enum: ['Programada', 'Completada', 'Cancelada', 'No asistio'], default: 'Programada' },
                        motivo: { type: 'string' },
                        observaciones: { type: 'string' }
                    }
                },
                SesionTerapia: {
                    type: 'object',
                    required: ['paciente_id', 'medico_id', 'tipo_terapia', 'fecha'],
                    properties: {
                        _id: { type: 'string', description: 'ObjectId de MongoDB' },
                        paciente_id: { type: 'integer' },
                        paciente_nombre: { type: 'string' },
                        medico_id: { type: 'integer' },
                        tipo_terapia: {
                            type: 'string',
                            enum: ['Cognitivo-conductual', 'Psicoanalisis', 'Terapia grupal', 'Terapia familiar', 'Terapia dialectico-conductual', 'Terapia de exposicion', 'Psicoeducacion']
                        },
                        fecha: { type: 'string', format: 'date-time' },
                        duracion_minutos: { type: 'integer', default: 45 },
                        notas_clinicas: { type: 'string' },
                        objetivos: { type: 'array', items: { type: 'string' } },
                        tecnicas_utilizadas: { type: 'array', items: { type: 'string' } },
                        progreso: { type: 'string' },
                        estado_emocional: { type: 'string', enum: ['Estable', 'Ansioso', 'Deprimido', 'Agitado', 'Mejorado'] },
                        proximos_pasos: { type: 'string' }
                    }
                },
                Medicamento: {
                    type: 'object',
                    required: ['nombre_comercial', 'nombre_generico'],
                    properties: {
                        id: { type: 'integer' },
                        nombre_comercial: { type: 'string', example: 'Prozac' },
                        nombre_generico: { type: 'string', example: 'Fluoxetina' },
                        presentacion: { type: 'string', example: 'Capsulas 20mg' },
                        dosis_estandar: { type: 'string', example: '20-60mg/dia' },
                        tipo: { type: 'string', enum: ['Antipsicotico', 'Antidepresivo', 'Ansiolitico', 'Estabilizador del animo', 'Hipnotico', 'Estimulante'] },
                        contraindicaciones: { type: 'string' },
                        efectos_secundarios: { type: 'string' }
                    }
                },
                Prescripcion: {
                    type: 'object',
                    required: ['paciente_id', 'medico_id', 'medicamento_id', 'dosis', 'frecuencia', 'fecha_inicio'],
                    properties: {
                        id: { type: 'integer' },
                        paciente_id: { type: 'integer' },
                        medico_id: { type: 'integer' },
                        medicamento_id: { type: 'integer' },
                        dosis: { type: 'string', example: '20mg' },
                        frecuencia: { type: 'string', example: 'Una vez al dia' },
                        via_administracion: { type: 'string', default: 'Oral' },
                        fecha_inicio: { type: 'string', format: 'date' },
                        fecha_fin: { type: 'string', format: 'date' },
                        instrucciones: { type: 'string' },
                        activo: { type: 'boolean', default: true }
                    }
                },
                Diagnostico: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        codigo_cie10: { type: 'string', example: 'F32.1' },
                        nombre: { type: 'string', example: 'Episodio depresivo moderado' },
                        descripcion: { type: 'string' },
                        categoria: { type: 'string', example: 'Trastornos del estado de animo' }
                    }
                },
                SyncResult: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        procesados: { type: 'integer' },
                        exitosos: { type: 'integer' },
                        fallidos: { type: 'integer' },
                        duracion_segundos: { type: 'integer' },
                        errores: { type: 'array', items: { type: 'object' } }
                    }
                },
                SyncStats: {
                    type: 'object',
                    properties: {
                        postgresql: {
                            type: 'object',
                            properties: {
                                pacientes: { type: 'integer' },
                                medicos: { type: 'integer' }
                            }
                        },
                        mongodb: {
                            type: 'object',
                            properties: {
                                pacientes_sync: { type: 'integer' },
                                sesiones_terapia: { type: 'integer' }
                            }
                        },
                        ultima_sincronizacion: { type: 'object' }
                    }
                },
                Estadisticas: {
                    type: 'object',
                    properties: {
                        pacientes_activos: { type: 'integer' },
                        medicos_activos: { type: 'integer' },
                        citas_hoy: { type: 'integer' },
                        sesiones_totales: { type: 'integer' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        error: { type: 'string' },
                        details: { type: 'string' }
                    }
                }
            }
        }
    },
    apis: ['./routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
