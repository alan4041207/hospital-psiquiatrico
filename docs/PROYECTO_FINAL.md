# Proyecto Final - Sistema de Integracion PostgreSQL-MongoDB

## Informacion del Proyecto

| Campo | Valor |
|-------|-------|
| **Titulo** | Sistema de Gestion Hospital Psiquiatrico |
| **Autor** | Alan |
| **Universidad** | UISEK |
| **Materia** | Bases de Datos Avanzadas |
| **Fecha** | Febrero 2025 |

---

## 1. Introduccion

### 1.1 Contexto

En el ambito de la salud mental, los hospitales psiquiatricos manejan informacion heterogenea que incluye datos estructurados (pacientes, citas, prescripciones) y datos semi-estructurados (notas clinicas, evaluaciones psicologicas, historiales).

Este proyecto implementa un sistema que aprovecha las fortalezas de dos paradigmas de bases de datos:

- **PostgreSQL** (Relacional): Para datos con estructura fija y relaciones claras
- **MongoDB** (Documental): Para datos flexibles y documentos complejos

### 1.2 Problema a Resolver

Los sistemas tradicionales de salud enfrentan desafios al:
- Almacenar notas clinicas extensas y variables
- Mantener consistencia entre diferentes sistemas
- Escalar con el crecimiento de datos no estructurados

### 1.3 Solucion Propuesta

Un sistema hibrido con:
- API REST unificada
- Sincronizacion bidireccional automatica
- Resolucion inteligente de conflictos
- Interfaz web moderna

---

## 2. Objetivos

### 2.1 Objetivo General

Desarrollar un sistema de gestion hospitalaria que integre bases de datos relacionales y NoSQL con sincronizacion automatica.

### 2.2 Objetivos Especificos

1. **Disenar** un esquema relacional normalizado en PostgreSQL
2. **Modelar** colecciones flexibles en MongoDB para datos clinicos
3. **Implementar** una API REST que abstraiga ambas bases de datos
4. **Desarrollar** un servicio de sincronizacion bidireccional
5. **Crear** mecanismos de deteccion y resolucion de conflictos
6. **Construir** una interfaz web funcional con React

---

## 3. Marco Teorico

### 3.1 Bases de Datos Relacionales (PostgreSQL)

PostgreSQL es un SGBD relacional que garantiza:
- **ACID**: Atomicidad, Consistencia, Aislamiento, Durabilidad
- **Integridad referencial**: Claves foraneas y restricciones
- **SQL estandar**: Consultas complejas con JOINs

**Casos de uso ideales**:
- Datos con estructura fija
- Transacciones complejas
- Reportes con agregaciones

### 3.2 Bases de Datos NoSQL (MongoDB)

MongoDB es una base de datos documental que ofrece:
- **Esquema flexible**: Documentos JSON/BSON
- **Escalabilidad horizontal**: Sharding nativo
- **Consultas ricas**: Agregaciones y busqueda de texto

**Casos de uso ideales**:
- Datos semi-estructurados
- Documentos con campos variables
- Alta velocidad de escritura

### 3.3 Sincronizacion de Datos

La sincronizacion entre bases de datos heterogeneas requiere:
- **Transformacion de datos**: Mapeo relacional a documental
- **Deteccion de cambios**: Timestamps y comparaciones
- **Resolucion de conflictos**: Estrategias definidas

---

## 4. Analisis y Diseno

### 4.1 Modelo Entidad-Relacion (PostgreSQL)

```
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│  PACIENTES  │────<│PACIENTE_DIAGNOST│>────│ DIAGNOSTICOS│
└─────────────┘     └─────────────────┘     └─────────────┘
       │                    │
       │                    │
       ▼                    ▼
┌─────────────┐     ┌─────────────────┐
│    CITAS    │────<│ PERSONAL_MEDICO │
└─────────────┘     └─────────────────┘
       │                    │
       │                    │
       ▼                    ▼
┌─────────────┐     ┌─────────────────┐
│PRESCRIPCIONES│───<│  MEDICAMENTOS   │
└─────────────┘     └─────────────────┘
```

### 4.2 Modelo de Documentos (MongoDB)

```javascript
// sesiones_terapia
{
  paciente_id: Number,
  paciente_nombre: String,
  medico_id: Number,
  tipo_terapia: String,
  fecha: Date,
  duracion_minutos: Number,
  notas_clinicas: String,
  objetivos: [String],
  tecnicas_utilizadas: [String],
  progreso: String,
  estado_emocional: String,
  proximos_pasos: String
}

// evaluaciones_psicologicas
{
  paciente_id: Number,
  fecha_evaluacion: Date,
  tipo_evaluacion: String,
  pruebas_aplicadas: [{
    nombre: String,
    puntaje: Number,
    interpretacion: String
  }],
  conclusiones: String,
  recomendaciones: [String]
}

// historial_clinico
{
  paciente_id: Number,
  datos_demograficos: {...},
  antecedentes: {
    personales: {...},
    psiquiatricos: {...},
    familiares: {...}
  },
  habitos: {...},
  red_apoyo: {...},
  diagnosticos_actuales: [{...}],
  tratamiento_actual: {...}
}
```

### 4.3 Arquitectura del Sistema

```
┌────────────────────────────────────────────────────────────┐
│                     CAPA DE PRESENTACION                    │
│  ┌──────────────────────┐  ┌──────────────────────────────┐│
│  │   React Frontend     │  │      Swagger UI              ││
│  │   (SPA)              │  │      (API Docs)              ││
│  └──────────┬───────────┘  └───────────────┬──────────────┘│
└─────────────┼──────────────────────────────┼───────────────┘
              │                              │
              ▼                              ▼
┌────────────────────────────────────────────────────────────┐
│                     CAPA DE SERVICIOS                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                Express.js Backend                     │  │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────────┐   │  │
│  │  │ Routes   │ │Controllers│ │ Sync Service       │   │  │
│  │  └──────────┘ └──────────┘ │ - AutoSync         │   │  │
│  │                            │ - ConflictResolver │   │  │
│  │                            └────────────────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
              │                              │
              ▼                              ▼
┌────────────────────────────────────────────────────────────┐
│                     CAPA DE DATOS                           │
│  ┌─────────────────────┐    ┌─────────────────────┐        │
│  │     PostgreSQL      │◄──►│      MongoDB        │        │
│  │  - Pacientes        │Sync│  - Sesiones         │        │
│  │  - Medicos          │    │  - Evaluaciones     │        │
│  │  - Citas            │    │  - Historiales      │        │
│  │  - Prescripciones   │    │  - Pacientes_sync   │        │
│  └─────────────────────┘    └─────────────────────┘        │
└────────────────────────────────────────────────────────────┘
```

---

## 5. Implementacion

### 5.1 Tecnologias Utilizadas

| Categoria | Tecnologia | Version | Proposito |
|-----------|------------|---------|-----------|
| Backend | Node.js | 18.x | Runtime JavaScript |
| Framework | Express.js | 4.18 | API REST |
| BD Relacional | PostgreSQL | 14 | Datos estructurados |
| BD NoSQL | MongoDB | 6.x | Datos documentales |
| Frontend | React | 18.2 | Interfaz de usuario |
| Bundler | Vite | 5.0 | Build tool |
| Documentacion | Swagger | 6.2 | API docs |

### 5.2 Estructura del Proyecto

```
hospital-psiquiatrico/
├── backend/
│   ├── config/
│   │   ├── mongodb.js        # Conexion MongoDB
│   │   ├── postgresql.js     # Pool PostgreSQL
│   │   └── swagger.js        # Configuracion Swagger
│   ├── controllers/
│   │   ├── pacientesController.js
│   │   └── sesionesController.js
│   ├── routes/
│   │   └── index.js          # Todas las rutas API
│   ├── services/
│   │   ├── syncService.js    # Sincronizacion manual
│   │   └── autoSyncService.js # Sincronizacion automatica
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── database/
│   ├── postgresql/
│   │   ├── schema.sql
│   │   └── data.sql
│   └── mongodb/
│       └── collections.js
├── scripts/
│   └── simular_conflicto.js
└── docs/
```

### 5.3 Algoritmo de Sincronizacion

```javascript
// Pseudocodigo del servicio de sincronizacion
async function runSync() {
  // 1. Detectar conflictos
  const conflictos = await detectConflicts();

  // 2. Resolver conflictos automaticamente
  for (const conflicto of conflictos) {
    const rule = getRuleForEntity(conflicto.entidad);
    if (rule.autoResolve) {
      await resolveConflict(conflicto, rule.strategy);
    }
    await logConflict(conflicto);
  }

  // 3. Ejecutar sincronizaciones segun reglas
  if (rules.pacientes.enabled) {
    await syncPacientesToMongo();
  }
  if (rules.sesiones.enabled) {
    await syncSesionesToPostgres();
  }
}

// Deteccion de conflictos
async function detectConflicts() {
  const pacientesPG = await pool.query('SELECT * FROM pacientes');

  for (const pg of pacientesPG.rows) {
    const mongo = await db.collection('pacientes_completos')
      .findOne({ postgres_id: pg.id });

    if (mongo && hasDifferences(pg, mongo)) {
      conflictos.push({
        entidad: 'pacientes',
        id: pg.id,
        postgres: pg,
        mongodb: mongo
      });
    }
  }
  return conflictos;
}

// Resolucion de conflictos
async function resolveConflict(conflicto, strategy) {
  switch(strategy) {
    case 'ultima_actualizacion':
      // Comparar timestamps
      if (pg.updated_at > mongo.updated_at) {
        await updateMongo(conflicto);
      } else {
        await updatePostgres(conflicto);
      }
      break;
    case 'prioridad_postgres':
      await updateMongo(conflicto);
      break;
    case 'prioridad_mongo':
      await updatePostgres(conflicto);
      break;
  }
}
```

---

## 6. Resultados

### 6.1 Funcionalidades Implementadas

| Modulo | Estado | Descripcion |
|--------|--------|-------------|
| CRUD Pacientes | Completo | PostgreSQL con validaciones |
| CRUD Medicos | Completo | PostgreSQL con relaciones |
| CRUD Sesiones | Completo | MongoDB con documentos ricos |
| Sincronizacion Manual | Completo | Endpoints API |
| Sincronizacion Automatica | Completo | Intervalo configurable |
| Deteccion Conflictos | Completo | Comparacion de campos |
| Resolucion Conflictos | Completo | 3 estrategias |
| Dashboard | Completo | Estadisticas en tiempo real |
| Monitor Sync | Completo | Logs y estado |

### 6.2 Metricas del Sistema

| Metrica | Valor |
|---------|-------|
| Endpoints API | 35+ |
| Tablas PostgreSQL | 8 |
| Colecciones MongoDB | 5 |
| Componentes React | 15+ |
| Lineas de codigo | ~3000 |

### 6.3 Capturas de Pantalla

*Las capturas de pantalla se encuentran en el directorio docs/screenshots/*

---

## 7. Conclusiones

### 7.1 Logros

1. **Integracion exitosa** de PostgreSQL y MongoDB en un sistema unificado
2. **Sincronizacion automatica** funcional con deteccion de conflictos
3. **API REST completa** con documentacion Swagger
4. **Interfaz intuitiva** que permite gestion completa del hospital

### 7.2 Lecciones Aprendidas

1. La eleccion de base de datos debe basarse en el tipo de datos
2. La sincronizacion entre BD heterogeneas requiere estrategias de conflictos
3. El modelado documental permite flexibilidad en datos clinicos

### 7.3 Trabajo Futuro

- Implementar autenticacion JWT
- Agregar notificaciones en tiempo real (WebSockets)
- Desarrollar reportes y exportacion de datos
- Implementar backup automatico
- Escalar con Docker y Kubernetes

---

## 8. Referencias

1. PostgreSQL Documentation - https://www.postgresql.org/docs/
2. MongoDB Manual - https://www.mongodb.com/docs/manual/
3. Express.js Guide - https://expressjs.com/
4. React Documentation - https://react.dev/
5. Swagger OpenAPI - https://swagger.io/specification/

---

## Anexos

### A. Comandos SQL Principales

```sql
-- Obtener pacientes con diagnosticos
SELECT p.*, d.nombre as diagnostico
FROM pacientes p
LEFT JOIN paciente_diagnostico pd ON p.id = pd.paciente_id
LEFT JOIN diagnosticos d ON pd.diagnostico_id = d.id;

-- Citas del dia
SELECT c.*, p.nombre, m.nombre as medico
FROM citas c
JOIN pacientes p ON c.paciente_id = p.id
JOIN personal_medico m ON c.medico_id = m.id
WHERE DATE(c.fecha_hora) = CURRENT_DATE;
```

### B. Consultas MongoDB

```javascript
// Sesiones de un paciente
db.sesiones_terapia.find({ paciente_id: 1 })
  .sort({ fecha: -1 });

// Evaluaciones con puntaje alto en depresion
db.evaluaciones_psicologicas.find({
  "pruebas_aplicadas.nombre": /Depresion/,
  "pruebas_aplicadas.puntaje": { $gt: 20 }
});

// Pipeline de agregacion
db.sesiones_terapia.aggregate([
  { $group: {
    _id: "$tipo_terapia",
    total: { $sum: 1 },
    duracion_promedio: { $avg: "$duracion_minutos" }
  }}
]);
```

### C. API de Sincronizacion

```bash
# Iniciar sincronizacion automatica
curl -X POST http://localhost:3001/api/sync/auto/start

# Ejecutar sincronizacion inmediata
curl -X POST http://localhost:3001/api/sync/auto/run-now

# Ver configuracion
curl http://localhost:3001/api/sync/auto/config

# Ver logs de conflictos
curl http://localhost:3001/api/sync/logs
```
