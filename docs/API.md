# Documentacion de la API REST

## Base URL

```
http://localhost:3001/api
```

## Documentacion Interactiva

Swagger UI disponible en: `http://localhost:3001/api-docs`

---

## Endpoints

### Pacientes

#### Listar todos los pacientes

```http
GET /pacientes
```

**Respuesta exitosa (200):**
```json
[
  {
    "id": 1,
    "cedula": "1723456789",
    "nombre": "Juan",
    "apellido": "Perez",
    "fecha_nacimiento": "1985-03-15",
    "genero": "Masculino",
    "telefono": "0987654321",
    "direccion": "Av. Principal 123",
    "contacto_emergencia": "Maria Perez",
    "telefono_emergencia": "0998765432",
    "fecha_ingreso": "2025-01-15",
    "estado": "Activo",
    "observaciones": null,
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  }
]
```

#### Obtener paciente por ID

```http
GET /pacientes/:id
```

**Parametros:**
| Parametro | Tipo | Descripcion |
|-----------|------|-------------|
| id | integer | ID del paciente |

#### Crear paciente

```http
POST /pacientes
```

**Body:**
```json
{
  "cedula": "1712345678",
  "nombre": "Maria",
  "apellido": "Garcia",
  "fecha_nacimiento": "1990-05-20",
  "genero": "Femenino",
  "telefono": "0991234567",
  "direccion": "Calle 10 y Av. Norte",
  "contacto_emergencia": "Pedro Garcia",
  "telefono_emergencia": "0997654321"
}
```

#### Actualizar paciente

```http
PUT /pacientes/:id
```

#### Eliminar paciente

```http
DELETE /pacientes/:id
```

---

### Personal Medico

#### Listar medicos

```http
GET /medicos
```

**Respuesta exitosa (200):**
```json
[
  {
    "id": 1,
    "cedula": "1701234567",
    "nombre": "Carlos",
    "apellido": "Martinez",
    "especialidad": "Psiquiatria",
    "licencia_profesional": "PSQ-001",
    "telefono": "0981234567",
    "email": "carlos.martinez@hospital.com",
    "estado": "Activo",
    "created_at": "2025-01-01T08:00:00.000Z",
    "updated_at": "2025-01-01T08:00:00.000Z"
  }
]
```

#### Obtener medico por ID

```http
GET /medicos/:id
```

#### Crear medico

```http
POST /medicos
```

**Body:**
```json
{
  "cedula": "1709876543",
  "nombre": "Ana",
  "apellido": "Lopez",
  "especialidad": "Psicologia",
  "licencia_profesional": "PSI-002",
  "telefono": "0989876543",
  "email": "ana.lopez@hospital.com"
}
```

#### Actualizar medico

```http
PUT /medicos/:id
```

#### Eliminar medico

```http
DELETE /medicos/:id
```

---

### Sesiones de Terapia (MongoDB)

#### Listar sesiones

```http
GET /sesiones
```

**Respuesta exitosa (200):**
```json
[
  {
    "_id": "65abc123def456789",
    "paciente_id": 1,
    "paciente_nombre": "Juan Perez",
    "medico_id": 3,
    "tipo_terapia": "Cognitivo-conductual",
    "fecha": "2025-02-01T14:00:00.000Z",
    "duracion_minutos": 45,
    "notas_clinicas": "Trabajo en identificacion de pensamientos automaticos...",
    "objetivos": [
      "Identificar pensamientos automaticos negativos",
      "Mejorar patron de sueno"
    ],
    "tecnicas_utilizadas": ["Reestructuracion cognitiva"],
    "progreso": "Paciente muestra buena comprension...",
    "estado_emocional": "Deprimido pero esperanzado",
    "proximos_pasos": "Continuar con registro de pensamientos",
    "created_at": "2025-02-01T14:45:00.000Z",
    "updated_at": "2025-02-01T14:45:00.000Z"
  }
]
```

#### Obtener sesiones por paciente

```http
GET /sesiones/paciente/:pacienteId
```

#### Obtener sesion por ID

```http
GET /sesiones/:id
```

**Nota:** El ID es un ObjectId de MongoDB (string hexadecimal de 24 caracteres)

#### Crear sesion

```http
POST /sesiones
```

**Body:**
```json
{
  "paciente_id": 1,
  "paciente_nombre": "Juan Perez",
  "medico_id": 3,
  "tipo_terapia": "Cognitivo-conductual",
  "fecha": "2025-02-10T14:00:00Z",
  "duracion_minutos": 45,
  "notas_clinicas": "Sesion de seguimiento...",
  "objetivos": ["Objetivo 1", "Objetivo 2"],
  "tecnicas_utilizadas": ["Tecnica 1"],
  "progreso": "Paciente progresa adecuadamente",
  "estado_emocional": "Estable",
  "proximos_pasos": "Continuar tratamiento"
}
```

#### Actualizar sesion

```http
PUT /sesiones/:id
```

#### Eliminar sesion

```http
DELETE /sesiones/:id
```

---

### Citas

#### Listar citas

```http
GET /citas
```

**Respuesta:**
```json
[
  {
    "id": 1,
    "paciente_id": 1,
    "medico_id": 2,
    "fecha_hora": "2025-02-10T09:00:00.000Z",
    "tipo_consulta": "Control",
    "duracion_minutos": 45,
    "estado": "Programada",
    "motivo": "Revision de medicacion",
    "observaciones": null,
    "paciente_nombre": "Juan",
    "paciente_apellido": "Perez",
    "medico_nombre": "Carlos",
    "medico_apellido": "Martinez"
  }
]
```

#### Crear cita

```http
POST /citas
```

**Body:**
```json
{
  "paciente_id": 1,
  "medico_id": 2,
  "fecha_hora": "2025-02-15T10:00:00",
  "tipo_consulta": "Control",
  "duracion_minutos": 45,
  "motivo": "Seguimiento de tratamiento"
}
```

#### Actualizar cita

```http
PUT /citas/:id
```

#### Eliminar cita

```http
DELETE /citas/:id
```

---

### Medicamentos

#### Listar medicamentos

```http
GET /medicamentos
```

#### Crear medicamento

```http
POST /medicamentos
```

**Body:**
```json
{
  "nombre_comercial": "Prozac",
  "nombre_generico": "Fluoxetina",
  "presentacion": "Capsulas 20mg",
  "dosis_estandar": "20-60mg/dia",
  "tipo": "Antidepresivo",
  "contraindicaciones": "IMAO en ultimas 2 semanas",
  "efectos_secundarios": "Nauseas, insomnio, cefalea"
}
```

---

### Prescripciones

#### Listar prescripciones

```http
GET /prescripciones
```

#### Prescripciones por paciente

```http
GET /prescripciones/paciente/:pacienteId
```

#### Crear prescripcion

```http
POST /prescripciones
```

**Body:**
```json
{
  "paciente_id": 1,
  "medico_id": 2,
  "medicamento_id": 1,
  "dosis": "20mg",
  "frecuencia": "Una vez al dia por la manana",
  "via_administracion": "Oral",
  "fecha_inicio": "2025-02-01",
  "fecha_fin": "2025-05-01",
  "instrucciones": "Tomar con alimentos"
}
```

---

### Diagnosticos

#### Listar diagnosticos CIE-10

```http
GET /diagnosticos
```

#### Crear diagnostico

```http
POST /diagnosticos
```

**Body:**
```json
{
  "codigo_cie10": "F32.1",
  "nombre": "Episodio depresivo moderado",
  "descripcion": "Episodio depresivo de severidad moderada...",
  "categoria": "Trastornos del humor"
}
```

---

### Estadisticas

#### Obtener estadisticas generales

```http
GET /estadisticas
```

**Respuesta:**
```json
{
  "pacientes_activos": 10,
  "medicos_activos": 5,
  "citas_hoy": 3,
  "sesiones_totales": 25
}
```

---

### Sincronizacion

#### Sincronizar pacientes PostgreSQL -> MongoDB

```http
POST /sync/pg-to-mongo/pacientes
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Sincronizacion completada",
  "registros_procesados": 10,
  "registros_exitosos": 10,
  "registros_fallidos": 0
}
```

#### Sincronizar medicos PostgreSQL -> MongoDB

```http
POST /sync/pg-to-mongo/medicos
```

#### Sincronizar sesiones MongoDB -> PostgreSQL

```http
POST /sync/mongo-to-pg/sesiones
```

#### Sincronizacion bidireccional completa

```http
POST /sync/bidirectional
```

#### Obtener estadisticas de sincronizacion

```http
GET /sync/stats
```

**Respuesta:**
```json
{
  "postgresql": {
    "pacientes": 10,
    "medicos": 5,
    "citas": 20,
    "prescripciones": 15
  },
  "mongodb": {
    "sesiones_terapia": 25,
    "evaluaciones_psicologicas": 8,
    "historial_clinico": 5,
    "pacientes_sync": 10,
    "medicos_sync": 5
  }
}
```

#### Obtener historial de sincronizaciones

```http
GET /sync/history?limit=50
```

#### Resolver conflicto manualmente

```http
POST /sync/resolve-conflict
```

**Body:**
```json
{
  "entidad": "pacientes",
  "id": 1,
  "strategy": "ultima_actualizacion"
}
```

**Estrategias disponibles:**
- `ultima_actualizacion` - Gana el registro mas reciente
- `prioridad_postgres` - PostgreSQL siempre prevalece
- `prioridad_mongo` - MongoDB siempre prevalece

#### Ver datos sincronizados en MongoDB

```http
GET /sync/mongo-data/:collection
```

**Colecciones disponibles:**
- `pacientes_completos`
- `medicos_sync`
- `sesiones_terapia`
- `evaluaciones_psicologicas`
- `historial_clinico`

---

### Sincronizacion Automatica

#### Obtener configuracion

```http
GET /sync/auto/config
```

**Respuesta:**
```json
{
  "enabled": true,
  "intervalMinutes": 2,
  "rules": {
    "pacientes": {
      "enabled": true,
      "direction": "pg_to_mongo",
      "conflictStrategy": "ultima_actualizacion",
      "autoResolve": true
    },
    "medicos": {
      "enabled": true,
      "direction": "pg_to_mongo",
      "conflictStrategy": "prioridad_postgres",
      "autoResolve": true
    },
    "sesiones": {
      "enabled": true,
      "direction": "mongo_to_pg",
      "conflictStrategy": "prioridad_mongo",
      "autoResolve": true
    }
  },
  "isRunning": true,
  "nextSync": "2025-02-04T15:30:00.000Z"
}
```

#### Actualizar configuracion

```http
PUT /sync/auto/config
```

**Body:**
```json
{
  "intervalMinutes": 5,
  "rules": {
    "pacientes": {
      "autoResolve": false
    }
  }
}
```

#### Iniciar sincronizacion automatica

```http
POST /sync/auto/start
```

#### Detener sincronizacion automatica

```http
POST /sync/auto/stop
```

#### Ejecutar sincronizacion inmediatamente

```http
POST /sync/auto/run-now
```

#### Detectar conflictos actuales

```http
GET /sync/auto/detect-conflicts
```

**Respuesta:**
```json
{
  "success": true,
  "conflictos": [
    {
      "tipo": "DATA_CONFLICT",
      "entidad": "pacientes",
      "id": 1,
      "mensaje": "Conflicto en paciente ID 1",
      "diferencias": [
        {
          "campo": "telefono",
          "postgres": "0991111111",
          "mongodb": "0992222222"
        }
      ]
    }
  ],
  "total": 1
}
```

---

### Logs de Conflictos

#### Obtener logs

```http
GET /sync/logs?limit=100&unresolved=false
```

**Parametros:**
| Parametro | Tipo | Default | Descripcion |
|-----------|------|---------|-------------|
| limit | integer | 100 | Numero maximo de registros |
| unresolved | boolean | false | Solo conflictos sin resolver |

#### Limpiar logs

```http
DELETE /sync/logs
```

---

## Codigos de Estado HTTP

| Codigo | Descripcion |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Datos invalidos |
| 404 | Not Found - Recurso no encontrado |
| 500 | Internal Server Error - Error del servidor |

## Ejemplos con cURL

### Crear un paciente

```bash
curl -X POST http://localhost:3001/api/pacientes \
  -H "Content-Type: application/json" \
  -d '{
    "cedula": "1712345678",
    "nombre": "Test",
    "apellido": "Usuario",
    "fecha_nacimiento": "1995-01-15",
    "genero": "Masculino",
    "telefono": "0991234567"
  }'
```

### Ejecutar sincronizacion

```bash
curl -X POST http://localhost:3001/api/sync/auto/run-now
```

### Ver estadisticas

```bash
curl http://localhost:3001/api/sync/stats
```
