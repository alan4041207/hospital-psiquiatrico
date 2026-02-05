-- =====================================================
-- SCRIPT DE DEMOSTRACION DE CONFLICTO - PostgreSQL
-- =====================================================
-- Este script modifica un paciente en PostgreSQL
-- Ejecutar: psql -d hospital_psiquiatrico -f scripts/demo_conflicto.sql

-- Ver estado actual
SELECT '=== ANTES DEL CONFLICTO ===' as mensaje;
SELECT id, nombre, apellido, telefono, updated_at FROM pacientes WHERE id = 1;

-- Crear conflicto: modificar en PostgreSQL
UPDATE pacientes
SET
    nombre = 'Juan-POSTGRES',
    telefono = '0991111111',
    observaciones = 'CONFLICTO: Modificado en PostgreSQL',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

-- Ver resultado
SELECT '=== DESPUES DE MODIFICAR EN POSTGRESQL ===' as mensaje;
SELECT id, nombre, apellido, telefono, observaciones, updated_at FROM pacientes WHERE id = 1;

SELECT '' as mensaje;
SELECT 'Ahora ejecuta el script de MongoDB: mongosh --file scripts/demo_conflicto.js' as siguiente_paso;
