# Sistema de Gestion Hospital Psiquiatrico

Sistema integral de gestion hospitalaria que integra **PostgreSQL** y **MongoDB** con sincronizacion bidireccional automatica.

## Descripcion

Este proyecto implementa un sistema de gestion para un hospital psiquiatrico utilizando una arquitectura hibrida de bases de datos:

- **PostgreSQL**: Datos estructurados y relacionales (pacientes, medicos, citas, medicamentos)
- **MongoDB**: Datos semi-estructurados y documentos clinicos (sesiones de terapia, evaluaciones, historiales)

### Caracteristicas Principales

- API REST completa con documentacion Swagger
- Sincronizacion bidireccional automatica entre bases de datos
- Deteccion y resolucion automatica de conflictos
- Interfaz web moderna con React
- Dashboard con estadisticas en tiempo real

## Arquitectura

```
hospital-psiquiatrico/
├── backend/                 # API REST (Node.js + Express)
│   ├── config/              # Configuracion de BD y Swagger
│   ├── controllers/         # Controladores de la API
│   ├── routes/              # Definicion de rutas
│   ├── services/            # Servicios de sincronizacion
│   └── server.js            # Punto de entrada
├── frontend/                # Interfaz web (React + Vite)
│   └── src/
│       └── App.jsx          # Componente principal
├── database/                # Scripts de base de datos
│   ├── postgresql/          # Schema y datos iniciales
│   └── mongodb/             # Colecciones MongoDB
├── scripts/                 # Scripts de utilidad
└── docs/                    # Documentacion adicional
```

## Tecnologias

| Componente | Tecnologia |
|------------|------------|
| Backend | Node.js, Express.js |
| Frontend | React 18, Vite |
| BD Relacional | PostgreSQL |
| BD NoSQL | MongoDB |
| Documentacion API | Swagger UI |
| Estilos | CSS3 |

## Requisitos Previos

- Node.js v18+
- PostgreSQL 14+
- MongoDB 6+
- npm o yarn

## Instalacion Rapida

```bash
# 1. Clonar el repositorio
git clone <repository-url>
cd hospital-psiquiatrico

# 2. Configurar PostgreSQL
psql -U postgres -f database/postgresql/schema.sql
psql -U postgres -f database/postgresql/data.sql

# 3. Configurar MongoDB
mongosh < database/mongodb/collections.js

# 4. Instalar dependencias del backend
cd backend
cp .env.example .env  # Editar con credenciales
npm install

# 5. Instalar dependencias del frontend
cd ../frontend
npm install

# 6. Iniciar los servicios
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

## URLs de Acceso

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001/api |
| Swagger UI | http://localhost:3001/api-docs |
| Health Check | http://localhost:3001/health |

## Endpoints de la API

### Pacientes
- `GET /api/pacientes` - Listar todos
- `GET /api/pacientes/:id` - Obtener por ID
- `POST /api/pacientes` - Crear nuevo
- `PUT /api/pacientes/:id` - Actualizar
- `DELETE /api/pacientes/:id` - Eliminar

### Sesiones de Terapia (MongoDB)
- `GET /api/sesiones` - Listar todas
- `GET /api/sesiones/paciente/:pacienteId` - Por paciente
- `POST /api/sesiones` - Crear nueva
- `PUT /api/sesiones/:id` - Actualizar
- `DELETE /api/sesiones/:id` - Eliminar

### Sincronizacion
- `POST /api/sync/pg-to-mongo/pacientes` - Sincronizar pacientes
- `POST /api/sync/mongo-to-pg/sesiones` - Sincronizar sesiones
- `POST /api/sync/bidirectional` - Sincronizacion completa
- `GET /api/sync/stats` - Estadisticas
- `GET /api/sync/auto/config` - Configuracion automatica

## Sincronizacion Automatica

El sistema incluye sincronizacion automatica configurable:

- **Intervalo**: Cada 2 minutos (configurable)
- **Direcciones**: PostgreSQL -> MongoDB y viceversa
- **Conflictos**: Resolucion automatica basada en reglas

### Estrategias de Resolucion de Conflictos

| Estrategia | Descripcion |
|------------|-------------|
| `ultima_actualizacion` | Gana el registro mas reciente |
| `prioridad_postgres` | PostgreSQL siempre prevalece |
| `prioridad_mongo` | MongoDB siempre prevalece |

## Modelo de Datos

### PostgreSQL

```sql
-- Tablas principales
pacientes           -- Informacion basica de pacientes
personal_medico     -- Staff medico del hospital
diagnosticos        -- Catalogo CIE-10
citas               -- Agenda de citas
medicamentos        -- Catalogo farmacologico
prescripciones      -- Tratamientos activos
```

### MongoDB

```javascript
// Colecciones principales
sesiones_terapia         // Notas de sesiones clinicas
evaluaciones_psicologicas // Resultados de pruebas
historial_clinico        // Documento completo del paciente
pacientes_completos      // Datos sincronizados
```

## Scripts Disponibles

### Backend
```bash
npm start     # Iniciar en produccion
npm run dev   # Iniciar con hot-reload
```

### Frontend
```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de produccion
npm run preview  # Vista previa del build
```

## Variables de Entorno

Crear archivo `backend/.env`:

```env
# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=hospital_psiquiatrico
PG_USER=postgres
PG_PASSWORD=tu_password

# MongoDB
MONGO_URI=mongodb://localhost:27017
MONGO_DB=hospital_psiquiatrico

# Server
PORT=3001
NODE_ENV=development
```

## Licencia

MIT License - Ver archivo LICENSE para mas detalles.

## Autor

Alan - UISEK

---

Para instrucciones detalladas, consulta [INSTRUCCIONES.md](./INSTRUCCIONES.md)
Para inicio rapido, consulta [GUIA_RAPIDA.md](./GUIA_RAPIDA.md)
