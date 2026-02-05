# Guia Rapida - Hospital Psiquiatrico

Esta guia te permitira tener el sistema funcionando en menos de 10 minutos.

## Prerequisitos

Asegurate de tener instalado:
- Node.js (v18 o superior)
- PostgreSQL (v14 o superior)
- MongoDB (v6 o superior)

## Paso 1: Configurar PostgreSQL

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear la base de datos
CREATE DATABASE hospital_psiquiatrico;

# Salir y ejecutar el schema
\q
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/schema.sql

# Cargar datos iniciales
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/data.sql
```

## Paso 2: Configurar MongoDB

```bash
# Iniciar MongoDB si no esta corriendo
mongod

# En otra terminal, cargar las colecciones
mongosh < database/mongodb/collections.js
```

## Paso 3: Configurar el Backend

```bash
# Ir al directorio backend
cd backend

# Crear archivo de configuracion
# En Windows:
copy .env.example .env
# En Linux/Mac:
# cp .env.example .env

# Editar .env con tus credenciales de PostgreSQL
# (ver contenido por defecto abajo)

# Instalar dependencias
npm install

# Iniciar el servidor
npm run dev
```

Contenido del archivo `.env`:
```env
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=hospital_psiquiatrico
PG_USER=postgres
PG_PASSWORD=12345

MONGO_URI=mongodb://localhost:27017
MONGO_DB=hospital_psiquiatrico

PORT=3001
NODE_ENV=development
```

## Paso 4: Configurar el Frontend

```bash
# En una nueva terminal, ir al directorio frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

## Paso 5: Acceder al Sistema

Abre tu navegador y visita:

| Pagina | URL |
|--------|-----|
| **Aplicacion Principal** | http://localhost:5173 |
| **Documentacion API** | http://localhost:3001/api-docs |

## Verificacion Rapida

1. Abre http://localhost:5173
2. Deberas ver el Dashboard con estadisticas
3. Navega a "Pacientes" - deberas ver una lista de pacientes
4. Navega a "Sincronizacion" - deberas ver el estado de sincronizacion

## Comandos Utiles

```bash
# Backend - Modo desarrollo (con hot-reload)
cd backend && npm run dev

# Backend - Modo produccion
cd backend && npm start

# Frontend - Desarrollo
cd frontend && npm run dev

# Frontend - Build produccion
cd frontend && npm run build
```

## Solucion de Problemas Comunes

### Error: ECONNREFUSED PostgreSQL
```
Verificar que PostgreSQL esta corriendo:
pg_isready -h localhost -p 5432
```

### Error: ECONNREFUSED MongoDB
```
Verificar que MongoDB esta corriendo:
mongosh --eval "db.runCommand({ping:1})"
```

### Puerto en uso
```bash
# Ver que proceso usa el puerto 3001
netstat -ano | findstr :3001
# o en Linux/Mac
lsof -i :3001
```

### Limpiar y reinstalar dependencias
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Siguiente Paso

Para instrucciones mas detalladas, consulta [INSTRUCCIONES.md](./INSTRUCCIONES.md)
