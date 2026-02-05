-- ================================================
-- SISTEMA DE HOSPITAL PSIQUIÁTRICO - PostgreSQL
-- ================================================

DROP TABLE IF EXISTS logs_sincronizacion CASCADE;
DROP TABLE IF EXISTS prescripciones CASCADE;
DROP TABLE IF EXISTS medicamentos CASCADE;
DROP TABLE IF EXISTS citas CASCADE;
DROP TABLE IF EXISTS paciente_diagnostico CASCADE;
DROP TABLE IF EXISTS diagnosticos CASCADE;
DROP TABLE IF EXISTS personal_medico CASCADE;
DROP TABLE IF EXISTS pacientes CASCADE;

-- TABLA: PACIENTES
CREATE TABLE pacientes (
    id SERIAL PRIMARY KEY,
    cedula VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    genero VARCHAR(20) CHECK (genero IN ('Masculino', 'Femenino', 'Otro')),
    telefono VARCHAR(15),
    direccion TEXT,
    contacto_emergencia VARCHAR(100),
    telefono_emergencia VARCHAR(15),
    fecha_ingreso DATE DEFAULT CURRENT_DATE,
    estado VARCHAR(20) DEFAULT 'Activo',
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: PERSONAL MÉDICO
CREATE TABLE personal_medico (
    id SERIAL PRIMARY KEY,
    cedula VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    especialidad VARCHAR(50) NOT NULL,
    licencia_profesional VARCHAR(20) UNIQUE,
    telefono VARCHAR(15),
    email VARCHAR(100),
    estado VARCHAR(20) DEFAULT 'Activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: DIAGNÓSTICOS
CREATE TABLE diagnosticos (
    id SERIAL PRIMARY KEY,
    codigo_cie10 VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: PACIENTE-DIAGNÓSTICO
CREATE TABLE paciente_diagnostico (
    id SERIAL PRIMARY KEY,
    paciente_id INT NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
    diagnostico_id INT NOT NULL REFERENCES diagnosticos(id) ON DELETE CASCADE,
    medico_id INT NOT NULL REFERENCES personal_medico(id),
    fecha_diagnostico DATE DEFAULT CURRENT_DATE,
    estado VARCHAR(20) DEFAULT 'Activo',
    notas TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(paciente_id, diagnostico_id)
);

-- TABLA: CITAS
CREATE TABLE citas (
    id SERIAL PRIMARY KEY,
    paciente_id INT NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
    medico_id INT NOT NULL REFERENCES personal_medico(id),
    fecha_hora TIMESTAMP NOT NULL,
    tipo_consulta VARCHAR(50) NOT NULL,
    duracion_minutos INT DEFAULT 45,
    estado VARCHAR(20) DEFAULT 'Programada',
    motivo TEXT,
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: MEDICAMENTOS
CREATE TABLE medicamentos (
    id SERIAL PRIMARY KEY,
    nombre_comercial VARCHAR(100) NOT NULL,
    nombre_generico VARCHAR(100) NOT NULL,
    presentacion VARCHAR(50),
    dosis_estandar VARCHAR(50),
    tipo VARCHAR(50),
    contraindicaciones TEXT,
    efectos_secundarios TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: PRESCRIPCIONES
CREATE TABLE prescripciones (
    id SERIAL PRIMARY KEY,
    paciente_id INT NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
    medico_id INT NOT NULL REFERENCES personal_medico(id),
    medicamento_id INT NOT NULL REFERENCES medicamentos(id),
    dosis VARCHAR(50) NOT NULL,
    frecuencia VARCHAR(100) NOT NULL,
    via_administracion VARCHAR(50) DEFAULT 'Oral',
    fecha_inicio DATE DEFAULT CURRENT_DATE,
    fecha_fin DATE,
    instrucciones TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: LOGS DE SINCRONIZACIÓN
CREATE TABLE logs_sincronizacion (
    id SERIAL PRIMARY KEY,
    tipo_sincronizacion VARCHAR(50) NOT NULL,
    entidad VARCHAR(50) NOT NULL,
    registros_procesados INT DEFAULT 0,
    registros_exitosos INT DEFAULT 0,
    registros_fallidos INT DEFAULT 0,
    estado VARCHAR(20) DEFAULT 'En proceso',
    mensaje TEXT,
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP,
    duracion_segundos INT
);

-- ÍNDICES
CREATE INDEX idx_pacientes_cedula ON pacientes(cedula);
CREATE INDEX idx_citas_fecha ON citas(fecha_hora);
CREATE INDEX idx_prescripciones_paciente ON prescripciones(paciente_id);

-- FUNCIÓN PARA ACTUALIZAR updated_at
CREATE OR REPLACE FUNCTION actualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- TRIGGERS
CREATE TRIGGER trigger_pacientes_updated_at
    BEFORE UPDATE ON pacientes
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trigger_personal_updated_at
    BEFORE UPDATE ON personal_medico
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_updated_at();