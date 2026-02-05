-- DATOS DE EJEMPLO - Hospital Psiquiatrico
-- Encoding: UTF-8

-- DIAGNOSTICOS (CIE-10)
INSERT INTO diagnosticos (codigo_cie10, nombre, descripcion, categoria) VALUES
('F32.1', 'Episodio depresivo moderado', 'Depresion con sintomas significativos', 'Trastornos del estado de animo'),
('F41.0', 'Trastorno de panico', 'Ataques de panico recurrentes', 'Trastornos de ansiedad'),
('F41.1', 'Trastorno de ansiedad generalizada', 'Ansiedad y preocupacion excesivas', 'Trastornos de ansiedad'),
('F20.0', 'Esquizofrenia paranoide', 'Esquizofrenia con ideas delirantes', 'Trastornos psicoticos'),
('F31.3', 'Trastorno bipolar', 'Alternancia entre episodios maniacos y depresivos', 'Trastornos bipolares'),
('F60.3', 'Trastorno de personalidad limite', 'Inestabilidad emocional', 'Trastornos de personalidad'),
('F10.2', 'Dependencia del alcohol', 'Dependencia fisica y psicologica', 'Trastornos por sustancias'),
('F90.0', 'TDAH', 'Deficit de atencion e hiperactividad', 'Trastornos del neurodesarrollo'),
('F43.1', 'Trastorno de estres postraumatico', 'Respuesta a evento traumatico', 'Trastornos relacionados con trauma'),
('F84.0', 'Autismo infantil', 'Trastorno del desarrollo', 'Trastornos del neurodesarrollo');

-- PERSONAL MEDICO
INSERT INTO personal_medico (cedula, nombre, apellido, especialidad, licencia_profesional, telefono, email) VALUES
('1234567890', 'Maria', 'Gonzalez', 'Psiquiatria', 'PSQ-2018-001', '0998765432', 'mgonzalez@hospital.com'),
('1234567891', 'Carlos', 'Rodriguez', 'Psiquiatria', 'PSQ-2019-045', '0998765433', 'crodriguez@hospital.com'),
('1234567892', 'Ana', 'Martinez', 'Psicologia Clinica', 'PSC-2020-078', '0998765434', 'amartinez@hospital.com'),
('1234567893', 'Jose', 'Lopez', 'Psicologia Clinica', 'PSC-2017-032', '0998765435', 'jlopez@hospital.com'),
('1234567894', 'Laura', 'Fernandez', 'Psiquiatria Infantil', 'PSQ-2021-089', '0998765436', 'lfernandez@hospital.com');

-- PACIENTES
INSERT INTO pacientes (cedula, nombre, apellido, fecha_nacimiento, genero, telefono, direccion, contacto_emergencia, telefono_emergencia, estado) VALUES
('1723456789', 'Juan', 'Perez', '1985-03-15', 'Masculino', '0987654321', 'Av. 10 de Agosto, Quito', 'Maria Perez', '0987654322', 'Activo'),
('1723456790', 'Sofia', 'Morales', '1992-07-22', 'Femenino', '0987654323', 'Calle Los Rosales, Quito', 'Pedro Morales', '0987654324', 'Activo'),
('1723456791', 'Miguel', 'Castro', '1978-11-08', 'Masculino', '0987654325', 'La Carolina, Quito', 'Ana Castro', '0987654326', 'Activo'),
('1723456792', 'Daniela', 'Vargas', '1995-02-14', 'Femenino', '0987654327', 'Av. Naciones Unidas, Quito', 'Luis Vargas', '0987654328', 'Activo'),
('1723456793', 'Andres', 'Mendoza', '1988-09-30', 'Masculino', '0987654329', 'Cumbaya, Quito', 'Carmen Mendoza', '0987654330', 'Activo'),
('1723456794', 'Gabriela', 'Ruiz', '2010-05-18', 'Femenino', '0987654331', 'Garcia Moreno, Quito', 'Sandra Ruiz', '0987654332', 'Activo'),
('1723456795', 'Fernando', 'Ortiz', '1965-12-03', 'Masculino', '0987654333', 'El Ejido, Quito', 'Rosa Ortiz', '0987654334', 'Activo'),
('1723456796', 'Valentina', 'Jimenez', '1990-08-25', 'Femenino', '0987654335', 'Av. America, Quito', 'Carlos Jimenez', '0987654336', 'Activo'),
('1723456797', 'Ricardo', 'Salazar', '1982-04-17', 'Masculino', '0987654337', 'La Floresta, Quito', 'Lucia Salazar', '0987654338', 'Activo'),
('1723456798', 'Isabella', 'Herrera', '2008-10-10', 'Femenino', '0987654339', '6 de Diciembre, Quito', 'Jorge Herrera', '0987654340', 'Activo');

-- ASIGNAR DIAGNOSTICOS A PACIENTES
INSERT INTO paciente_diagnostico (paciente_id, diagnostico_id, medico_id, notas) VALUES
(1, 1, 1, 'Episodio depresivo por estres laboral'),
(1, 3, 1, 'Ansiedad comorbida'),
(2, 4, 2, 'Primer episodio psicotico'),
(3, 7, 1, 'Dependencia alcoholica de 10 anios'),
(4, 6, 3, 'Trastorno limite de personalidad'),
(5, 5, 2, 'Trastorno bipolar tipo I'),
(6, 8, 5, 'TDAH combinado'),
(7, 4, 1, 'Esquizofrenia paranoide cronica'),
(8, 2, 3, 'Trastorno de panico con agorafobia'),
(9, 9, 3, 'TEPT por accidente de transito'),
(10, 10, 5, 'Evaluacion para TEA');

-- MEDICAMENTOS PSIQUIATRICOS
INSERT INTO medicamentos (nombre_comercial, nombre_generico, presentacion, dosis_estandar, tipo, contraindicaciones, efectos_secundarios) VALUES
('Prozac', 'Fluoxetina', 'Capsulas 20mg', '20-60mg/dia', 'Antidepresivo', 'IMAO, embarazo primer trimestre', 'Nauseas, insomnio, disfuncion sexual'),
('Zoloft', 'Sertralina', 'Tabletas 50mg', '50-200mg/dia', 'Antidepresivo', 'IMAO, disulfiram', 'Diarrea, mareos, somnolencia'),
('Risperdal', 'Risperidona', 'Tabletas 2mg', '2-8mg/dia', 'Antipsicotico', 'Hipersensibilidad, lactancia', 'Aumento de peso, sedacion'),
('Zyprexa', 'Olanzapina', 'Tabletas 10mg', '5-20mg/dia', 'Antipsicotico', 'Glaucoma, demencia', 'Aumento peso, diabetes'),
('Rivotril', 'Clonazepam', 'Tabletas 0.5mg', '0.5-4mg/dia', 'Ansiolitico', 'Miastenia gravis, apnea', 'Somnolencia, dependencia'),
('Litio', 'Carbonato de litio', 'Tabletas 300mg', '900-1800mg/dia', 'Estabilizador del animo', 'Insuficiencia renal, embarazo', 'Temblor, poliuria, hipotiroidismo'),
('Concerta', 'Metilfenidato', 'Tabletas 18mg', '18-54mg/dia', 'Estimulante', 'Glaucoma, ansiedad severa', 'Insomnio, perdida apetito');

-- PRESCRIPCIONES ACTIVAS
INSERT INTO prescripciones (paciente_id, medico_id, medicamento_id, dosis, frecuencia, via_administracion, fecha_inicio, instrucciones, activo) VALUES
(1, 1, 1, '20mg', 'Una vez al dia', 'Oral', CURRENT_DATE - INTERVAL '30 days', 'Tomar en la manana con alimentos', true),
(2, 2, 3, '4mg', 'Dos veces al dia', 'Oral', CURRENT_DATE - INTERVAL '15 days', 'Monitorear efectos secundarios', true),
(3, 1, 2, '100mg', 'Una vez al dia', 'Oral', CURRENT_DATE - INTERVAL '60 days', 'Para sintomas depresivos', true),
(5, 2, 6, '900mg', 'Tres veces al dia', 'Oral', CURRENT_DATE - INTERVAL '90 days', 'Controles de litemia cada 15 dias', true),
(6, 5, 7, '18mg', 'Una vez al dia', 'Oral', CURRENT_DATE - INTERVAL '45 days', 'Tomar antes del desayuno', true);

-- CITAS PROGRAMADAS
INSERT INTO citas (paciente_id, medico_id, fecha_hora, tipo_consulta, duracion_minutos, estado, motivo) VALUES
(1, 1, CURRENT_TIMESTAMP + INTERVAL '1 day', 'Seguimiento', 45, 'Programada', 'Control de tratamiento antidepresivo'),
(2, 2, CURRENT_TIMESTAMP + INTERVAL '2 days', 'Seguimiento', 60, 'Programada', 'Evaluacion antipsicotico'),
(3, 1, CURRENT_TIMESTAMP + INTERVAL '3 days', 'Psiquiatria', 45, 'Programada', 'Control mensual'),
(4, 3, CURRENT_TIMESTAMP + INTERVAL '4 days', 'Psicologia', 60, 'Programada', 'Terapia DBT'),
(5, 2, CURRENT_TIMESTAMP + INTERVAL '5 days', 'Seguimiento', 30, 'Programada', 'Control de litemia'),
(6, 5, CURRENT_TIMESTAMP + INTERVAL '1 day', 'Psiquiatria Infantil', 45, 'Programada', 'Evaluacion TDAH'),
(7, 1, CURRENT_TIMESTAMP + INTERVAL '2 days', 'Psiquiatria', 60, 'Programada', 'Control esquizofrenia'),
(8, 3, CURRENT_TIMESTAMP + INTERVAL '3 days', 'Psicologia', 45, 'Programada', 'Terapia cognitivo-conductual');

-- CONFIRMACION DE CARGA
SELECT 'Datos cargados exitosamente' as status,
       (SELECT COUNT(*) FROM pacientes) as total_pacientes,
       (SELECT COUNT(*) FROM personal_medico) as total_medicos,
       (SELECT COUNT(*) FROM diagnosticos) as total_diagnosticos,
       (SELECT COUNT(*) FROM medicamentos) as total_medicamentos,
       (SELECT COUNT(*) FROM citas) as total_citas;
