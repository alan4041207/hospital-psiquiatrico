@echo off
echo ============================================
echo  CONFIGURACION DE BASE DE DATOS
echo  Hospital Psiquiatrico
echo ============================================
echo.

REM Solicitar password de PostgreSQL
set /p PGPASSWORD="Ingresa el password de PostgreSQL (usuario postgres): "

echo.
echo [1/4] Creando base de datos PostgreSQL...
psql -U postgres -c "DROP DATABASE IF EXISTS hospital_psiquiatrico;"
psql -U postgres -c "CREATE DATABASE hospital_psiquiatrico;"

echo.
echo [2/4] Ejecutando schema SQL...
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/schema.sql

echo.
echo [3/4] Cargando datos iniciales PostgreSQL...
psql -U postgres -d hospital_psiquiatrico -f database/postgresql/data.sql

echo.
echo [4/4] Configurando MongoDB...
mongosh hospital_psiquiatrico --eval "db.dropDatabase()" 2>nul
mongosh < database/mongodb/collections.js

echo.
echo ============================================
echo  Base de datos configurada correctamente
echo ============================================
echo.
echo Tablas PostgreSQL creadas:
echo   - pacientes
echo   - personal_medico
echo   - diagnosticos
echo   - citas
echo   - medicamentos
echo   - prescripciones
echo.
echo Colecciones MongoDB creadas:
echo   - sesiones_terapia
echo   - evaluaciones_psicologicas
echo   - historial_clinico
echo.
pause
