-- =====================================================
-- RESTAURAR DATOS ORIGINALES - PostgreSQL
-- =====================================================
-- Ejecutar despues de la demo para limpiar
-- psql -d hospital_psiquiatrico -f scripts/restaurar_datos.sql

UPDATE pacientes
SET
    nombre = 'Juan',
    apellido = 'Perez',
    telefono = '0987654321',
    observaciones = NULL,
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

SELECT 'Datos restaurados en PostgreSQL' as mensaje;
SELECT id, nombre, apellido, telefono FROM pacientes WHERE id = 1;
