# Instrucciones Detalladas - Sistema Hospital Psiquiatrico

## Indice

1. [Introduccion](#introduccion)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Instalacion Completa](#instalacion-completa)
4. [Configuracion de Base de Datos](#configuracion-de-base-de-datos)
5. [API REST](#api-rest)
6. [Sincronizacion](#sincronizacion)
7. [Frontend](#frontend)
8. [Despliegue](#despliegue)

---

## Introduccion

El Sistema de Gestion de Hospital Psiquiatrico es una aplicacion web full-stack que demuestra la integracion entre bases de datos relacionales (PostgreSQL) y NoSQL (MongoDB) con sincronizacion bidireccional automatica.

### Objetivos del Proyecto

1. Gestionar informacion de pacientes y personal medico
2. Registrar sesiones de terapia con notas clinicas detalladas
3. Sincronizar datos entre PostgreSQL y MongoDB automaticamente
4. Detectar y resolver conflictos de datos
5. Proporcionar una interfaz web intuitiva

---

## Arquitectura del Sistema

### Diagrama de Arquitectura

```
┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │   Swagger UI    │
│   React + Vite  │     │   API Docs      │
│   :5173         │     │   :3001/api-docs│
└────────┬────────┘     └────────┬────────┘
         │                       │
         └───────────┬───────────┘
                     │
              ┌──────▼──────┐
              │   Backend   │
              │ Express.js  │
              │   :3001     │
              └──────┬──────┘
                     │
         ┌───────────┴───────────┐
         │                       │
    ┌────▼────┐            ┌────▼─────┐
    │PostgreSQL│◄──────────►│ MongoDB  │
    │  :5432   │  Sync     │  :27017  │
    └──────────┘  Service  └──────────┘
```

### Componentes

| Componente | Descripcion | Puerto |
|------------|-------------|--------|
| Frontend | Aplicacion React con Vite | 5173 |
| Backend | API REST con Express.js | 3001 |
| PostgreSQL | Base de datos relacional | 5432 |
| MongoDB | Base de datos documental | 27017 |

---

## Instalacion Completa

### Requisitos del Sistema

- **Sistema Operativo**: Windows 10+, macOS 10.15+, Ubuntu 20.04+
- **Node.js**: v18.0.0 o superior
- **npm**: v9.0.0 o superior
- **PostgreSQL**: v14.0 o superior
- **MongoDB**: v6.0 o superior
- **RAM**: Minimo 4GB (8GB recomendado)
- **Disco**: 500MB libres

### Instalacion de Dependencias Globales

#### Windows

```powershell
# Instalar Node.js desde https://nodejs.org

# Instalar PostgreSQL desde https://www.postgresql.org/download/windows/

# Instalar MongoDB desde https://www.mongodb.com/try/download/community
```

#### macOS

```bash
# Usando Homebrew
brew install node
brew install postgresql@14
brew install mongodb-community
```

#### Ubuntu/Debian

```bash
# Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# MongoDB
sudo apt-get install mongodb
```

### Instalacion del Proyecto

```bash
# 1. Clonar repositorio
git clone <url-del-repositorio>
cd hospital-psiquiatrico

# 2. Instalar dependencias del backend
cd backend
npm install

# 3. Instalar dependencias del frontend
cd ../frontend
npm install
```

---

## Configuracion de Base de Datos

### PostgreSQL

#### Crear la Base de Datos

```sql
-- Conectar como superusuario
psql -U postgres

-- Crear base de datos
CREATE DATABASE hospital_psiquiatrico;

-- Crear usuario especifico (opcional)
CREATE USER hospital_admin WITH ENCRYPTED PASSWORD 'tu_password_seguro';
GRANT ALL PRIVILEGES ON DATABASE hospital_psiquiatrico TO hospital_admin;

-- Conectar a la base de datos
\c hospital_psiquiatrico
```

#### Ejecutar Schema

```bash
# Desde la raiz del proyecto
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/schema.sql
```

#### Cargar Datos Iniciales

```bash
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/data.sql
```

#### Tablas Creadas

| Tabla | Descripcion |
|-------|-------------|
| `pacientes` | Informacion demografica de pacientes |
| `personal_medico` | Datos del staff medico |
| `diagnosticos` | Catalogo de diagnosticos CIE-10 |
| `paciente_diagnostico` | Relacion paciente-diagnostico |
| `citas` | Agenda de consultas |
| `medicamentos` | Catalogo de farmacos |
| `prescripciones` | Tratamientos activos |
| `logs_sincronizacion` | Historial de sincronizaciones |
| `logs_conflictos` | Registro de conflictos detectados |

### MongoDB

#### Inicializar Colecciones

```bash
# Ejecutar script de inicializacion
mongosh < database/mongodb/collections.js
```

#### Colecciones Creadas

| Coleccion | Descripcion |
|-----------|-------------|
| `sesiones_terapia` | Notas de sesiones clinicas |
| `evaluaciones_psicologicas` | Resultados de pruebas psicometricas |
| `historial_clinico` | Documento completo del paciente |
| `pacientes_completos` | Datos sincronizados desde PostgreSQL |
| `medicos_sync` | Medicos sincronizados desde PostgreSQL |

---

## API REST

### Autenticacion

Actualmente la API no requiere autenticacion. En produccion se recomienda implementar JWT o OAuth2.

### Endpoints Completos

#### Pacientes

```http
GET    /api/pacientes              # Listar todos los pacientes
GET    /api/pacientes/:id          # Obtener paciente por ID
POST   /api/pacientes              # Crear nuevo paciente
PUT    /api/pacientes/:id          # Actualizar paciente
DELETE /api/pacientes/:id          # Eliminar paciente
```

**Ejemplo - Crear Paciente:**

```bash
curl -X POST http://localhost:3001/api/pacientes \
  -H "Content-Type: application/json" \
  -d '{
    "cedula": "1234567890",
    "nombre": "Maria",
    "apellido": "Garcia",
    "fecha_nacimiento": "1990-05-15",
    "genero": "Femenino",
    "telefono": "0991234567"
  }'
```

#### Personal Medico

```http
GET    /api/medicos                # Listar medicos
GET    /api/medicos/:id            # Obtener medico por ID
POST   /api/medicos                # Crear medico
PUT    /api/medicos/:id            # Actualizar medico
DELETE /api/medicos/:id            # Eliminar medico
```

#### Sesiones de Terapia (MongoDB)

```http
GET    /api/sesiones               # Listar sesiones
GET    /api/sesiones/:id           # Obtener sesion por ObjectId
GET    /api/sesiones/paciente/:id  # Sesiones de un paciente
POST   /api/sesiones               # Crear sesion
PUT    /api/sesiones/:id           # Actualizar sesion
DELETE /api/sesiones/:id           # Eliminar sesion
```

**Ejemplo - Crear Sesion:**

```bash
curl -X POST http://localhost:3001/api/sesiones \
  -H "Content-Type: application/json" \
  -d '{
    "paciente_id": 1,
    "paciente_nombre": "Juan Perez",
    "medico_id": 3,
    "tipo_terapia": "Cognitivo-conductual",
    "fecha": "2025-02-10T14:00:00Z",
    "duracion_minutos": 45,
    "notas_clinicas": "Sesion de seguimiento...",
    "estado_emocional": "Mejorado"
  }'
```

#### Citas

```http
GET    /api/citas                  # Listar citas
POST   /api/citas                  # Crear cita
PUT    /api/citas/:id              # Actualizar cita
DELETE /api/citas/:id              # Eliminar cita
```

#### Medicamentos y Prescripciones

```http
GET    /api/medicamentos           # Catalogo de medicamentos
POST   /api/medicamentos           # Agregar medicamento
GET    /api/prescripciones         # Listar prescripciones
GET    /api/prescripciones/paciente/:id  # Prescripciones de paciente
POST   /api/prescripciones         # Crear prescripcion
```

#### Sincronizacion

```http
POST   /api/sync/pg-to-mongo/pacientes    # Sync pacientes a MongoDB
POST   /api/sync/pg-to-mongo/medicos      # Sync medicos a MongoDB
POST   /api/sync/mongo-to-pg/sesiones     # Sync sesiones a PostgreSQL
POST   /api/sync/bidirectional            # Sincronizacion completa
GET    /api/sync/stats                    # Estadisticas de ambas BD
GET    /api/sync/history                  # Historial de sincronizaciones
POST   /api/sync/resolve-conflict         # Resolver conflicto manualmente
```

#### Sincronizacion Automatica

```http
GET    /api/sync/auto/config              # Obtener configuracion
PUT    /api/sync/auto/config              # Actualizar configuracion
POST   /api/sync/auto/start               # Iniciar sync automatica
POST   /api/sync/auto/stop                # Detener sync automatica
POST   /api/sync/auto/run-now             # Ejecutar inmediatamente
GET    /api/sync/auto/detect-conflicts    # Detectar conflictos
GET    /api/sync/logs                     # Logs de conflictos
DELETE /api/sync/logs                     # Limpiar logs
```

---

## Sincronizacion

### Funcionamiento

El sistema mantiene datos sincronizados entre PostgreSQL y MongoDB:

```
PostgreSQL                    MongoDB
┌─────────────────┐          ┌─────────────────┐
│    pacientes    │ ──────►  │pacientes_completos│
│  personal_medico│ ──────►  │   medicos_sync   │
└─────────────────┘          └─────────────────┘
                   ◄──────── │ sesiones_terapia │
                             └─────────────────┘
```

### Configuracion de Sincronizacion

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
  }
}
```

### Estrategias de Conflictos

| Estrategia | Descripcion |
|------------|-------------|
| `ultima_actualizacion` | Compara timestamps, gana el mas reciente |
| `prioridad_postgres` | PostgreSQL siempre prevalece |
| `prioridad_mongo` | MongoDB siempre prevalece |

### Monitoreo

Ver logs de sincronizacion en:
- **Frontend**: Seccion "Sincronizacion"
- **API**: `GET /api/sync/logs`
- **Consola**: El backend muestra logs en tiempo real

---

## Frontend

### Estructura

```
frontend/
├── src/
│   ├── App.jsx         # Componente principal
│   ├── App.css         # Estilos
│   ├── main.jsx        # Punto de entrada
│   └── index.css       # Estilos globales
├── index.html
├── vite.config.js
└── package.json
```

### Paginas Disponibles

| Pagina | Descripcion |
|--------|-------------|
| Dashboard | Estadisticas generales y ultimas citas |
| Pacientes | CRUD de pacientes |
| Personal Medico | CRUD de medicos |
| Citas | Gestion de agenda |
| Sesiones Terapia | Notas clinicas (MongoDB) |
| Medicamentos | Catalogo farmacologico |
| Sincronizacion | Monitor de sync y conflictos |

### Desarrollo

```bash
cd frontend

# Servidor de desarrollo
npm run dev

# Build de produccion
npm run build

# Vista previa del build
npm run preview
```

---

## Despliegue

### Variables de Entorno para Produccion

```env
# Backend - .env.production
PG_HOST=tu-servidor-postgres
PG_PORT=5432
PG_DATABASE=hospital_psiquiatrico
PG_USER=app_user
PG_PASSWORD=password_seguro

MONGO_URI=mongodb://tu-servidor-mongo:27017
MONGO_DB=hospital_psiquiatrico

PORT=3001
NODE_ENV=production
```

### Build de Produccion

```bash
# Frontend
cd frontend
npm run build
# Los archivos se generan en frontend/dist/

# Backend
cd backend
npm start
```

### Docker (Opcional)

```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: hospital_psiquiatrico
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - mongodb
    environment:
      - PG_HOST=postgres
      - MONGO_URI=mongodb://mongodb:27017

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend

volumes:
  postgres_data:
  mongo_data:
```

---

## Soporte

Para problemas o preguntas:
1. Revisar la seccion de [Solucion de Problemas](./GUIA_RAPIDA.md#solucion-de-problemas-comunes)
2. Consultar la documentacion de la API en Swagger UI
3. Revisar logs del backend en la consola

---

**Autor**: Alan - UISEK
**Version**: 1.0.0
**Ultima actualizacion**: Febrero 2025
