// ================================================
// COLECCIONES MONGODB - HOSPITAL PSIQUIATRICO
// Sistema de Integracion PostgreSQL-MongoDB
// ================================================

// Conectar a la base de datos
db = db.getSiblingDB('hospital_psiquiatrico');

// Limpiar colecciones existentes
db.sesiones_terapia.drop();
db.pacientes_completos.drop();
db.medicos_sync.drop();
db.evaluaciones_psicologicas.drop();
db.historial_clinico.drop();

// ================================================
// COLECCION: SESIONES DE TERAPIA
// Datos nativos de MongoDB (no sincronizados desde PG)
// ================================================
db.sesiones_terapia.insertMany([
  {
    paciente_id: 1,
    paciente_nombre: "Juan Perez",
    medico_id: 3,
    tipo_terapia: "Cognitivo-conductual",
    fecha: new Date("2025-02-01T14:00:00Z"),
    duracion_minutos: 45,
    notas_clinicas: "Primera sesion. Trabajo en identificacion de pensamientos automaticos negativos. Paciente colaborador y motivado al cambio.",
    objetivos: [
      "Identificar pensamientos automaticos negativos",
      "Mejorar patron de sueno",
      "Desarrollar estrategias de afrontamiento"
    ],
    tecnicas_utilizadas: ["Reestructuracion cognitiva", "Psicoeducacion"],
    progreso: "Paciente muestra buena comprension del modelo cognitivo. Identifico 3 pensamientos automaticos durante la sesion.",
    estado_emocional: "Deprimido pero esperanzado",
    proximos_pasos: "Continuar con registro de pensamientos. Tarea: identificar 5 pensamientos negativos durante la semana.",
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    paciente_id: 2,
    paciente_nombre: "Sofia Morales",
    medico_id: 2,
    tipo_terapia: "Psicoeducacion",
    fecha: new Date("2025-02-02T11:00:00Z"),
    duracion_minutos: 60,
    notas_clinicas: "Sesion de psicoeducacion sobre esquizofrenia. Se explico el modelo vulnerabilidad-estres y la importancia de la adherencia al tratamiento.",
    objetivos: [
      "Adherencia al tratamiento farmacologico",
      "Reconocimiento de sintomas prodomicos",
      "Manejo de estres"
    ],
    tecnicas_utilizadas: ["Psicoeducacion", "Entrevista motivacional"],
    progreso: "Paciente comprende su diagnostico y la importancia de la medicacion.",
    estado_emocional: "Estable",
    proximos_pasos: "Continuar con psicoeducacion familiar. Involucrar a padres en proxima sesion.",
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    paciente_id: 4,
    paciente_nombre: "Daniela Vargas",
    medico_id: 3,
    tipo_terapia: "Terapia dialectico-conductual",
    fecha: new Date("2025-02-03T16:00:00Z"),
    duracion_minutos: 60,
    notas_clinicas: "Inicio de modulo de regulacion emocional. Trabajo en identificacion y etiquetado de emociones.",
    objetivos: [
      "Desarrollar tolerancia al malestar",
      "Reducir conductas impulsivas",
      "Mejorar regulacion emocional"
    ],
    tecnicas_utilizadas: ["Mindfulness", "TIPP (Temperatura, Intenso ejercicio, Respiracion acompasada, Relajacion muscular progresiva)"],
    progreso: "Paciente practico ejercicio de mindfulness durante 5 minutos. Reporta dificultad para mantener atencion.",
    estado_emocional: "Ansioso",
    proximos_pasos: "Practicar mindfulness 5 minutos diarios. Llevar diario de emociones.",
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    paciente_id: 8,
    paciente_nombre: "Valentina Jimenez",
    medico_id: 3,
    tipo_terapia: "Terapia de exposicion",
    fecha: new Date("2025-02-04T15:00:00Z"),
    duracion_minutos: 45,
    notas_clinicas: "Construccion de jerarquia de exposicion para agorafobia. Paciente identifica situaciones temidas y las ordena por nivel de ansiedad.",
    objetivos: [
      "Reducir frecuencia de ataques de panico",
      "Eliminar conductas de evitacion",
      "Desarrollar estrategias de afrontamiento in vivo"
    ],
    tecnicas_utilizadas: ["Exposicion gradual", "Respiracion diafragmatica", "Psicoeducacion sobre ansiedad"],
    progreso: "Jerarquia completada con 10 items. Paciente comprende modelo cognitivo del panico.",
    estado_emocional: "Ansioso pero motivado",
    proximos_pasos: "Iniciar exposiciones in vivo con item de menor ansiedad (caminar 1 cuadra solo/a).",
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    paciente_id: 5,
    paciente_nombre: "Andres Mendoza",
    medico_id: 2,
    tipo_terapia: "Psicoeducacion",
    fecha: new Date("2025-02-05T10:00:00Z"),
    duracion_minutos: 45,
    notas_clinicas: "Sesion de psicoeducacion sobre trastorno bipolar. Enfasis en reconocimiento de sintomas maniacos y depresivos.",
    objetivos: [
      "Reconocer signos tempranos de episodio",
      "Mantener adherencia a litio",
      "Establecer rutinas de sueno regulares"
    ],
    tecnicas_utilizadas: ["Psicoeducacion", "Grafico del animo"],
    progreso: "Paciente identifica 3 senales de alerta tempranas de mania: disminucion de sueno, aumento de energia, gastos impulsivos.",
    estado_emocional: "Estable (eutimico)",
    proximos_pasos: "Continuar grafico diario del animo. Proxima sesion revisar patron de sueno.",
    created_at: new Date(),
    updated_at: new Date()
  }
]);

// ================================================
// COLECCION: EVALUACIONES PSICOLOGICAS
// Almacena resultados de pruebas y escalas
// ================================================
db.evaluaciones_psicologicas.insertMany([
  {
    paciente_id: 1,
    paciente_nombre: "Juan Perez",
    medico_id: 3,
    fecha_evaluacion: new Date("2025-01-20"),
    tipo_evaluacion: "Evaluacion clinica inicial",
    pruebas_aplicadas: [
      {
        nombre: "Inventario de Depresion de Beck (BDI-II)",
        puntaje: 28,
        interpretacion: "Depresion moderada a severa"
      },
      {
        nombre: "Escala de Ansiedad de Hamilton (HAM-A)",
        puntaje: 22,
        interpretacion: "Ansiedad moderada"
      },
      {
        nombre: "Escala de Desesperanza de Beck",
        puntaje: 8,
        interpretacion: "Desesperanza leve"
      }
    ],
    conclusiones: "Cumple criterios para Trastorno Depresivo Mayor, episodio actual moderado con sintomas ansiosos. Sin ideacion suicida activa.",
    recomendaciones: [
      "Iniciar tratamiento farmacologico con ISRS",
      "Psicoterapia cognitivo-conductual semanal",
      "Seguimiento psiquiatrico cada 2-4 semanas",
      "Psicoeducacion sobre higiene del sueno"
    ],
    created_at: new Date()
  },
  {
    paciente_id: 4,
    paciente_nombre: "Daniela Vargas",
    medico_id: 3,
    fecha_evaluacion: new Date("2025-01-25"),
    tipo_evaluacion: "Evaluacion para TLP",
    pruebas_aplicadas: [
      {
        nombre: "Escala de Impulsividad de Barratt (BIS-11)",
        puntaje: 78,
        interpretacion: "Impulsividad alta"
      },
      {
        nombre: "Inventario de Sintomas de Personalidad Limite (BSL-23)",
        puntaje: 62,
        interpretacion: "Sintomatologia limite significativa"
      }
    ],
    conclusiones: "Perfil compatible con Trastorno de Personalidad Limite. Alta impulsividad y desregulacion emocional.",
    recomendaciones: [
      "Terapia dialectico-conductual (DBT)",
      "Manejo farmacologico de sintomas diana",
      "Contrato de seguridad",
      "Psicoeducacion familiar"
    ],
    created_at: new Date()
  }
]);

// ================================================
// COLECCION: HISTORIAL CLINICO COMPLETO
// Documento enriquecido con toda la informacion del paciente
// ================================================
db.historial_clinico.insertMany([
  {
    paciente_id: 1,
    datos_demograficos: {
      nombre_completo: "Juan Perez",
      cedula: "1723456789",
      fecha_nacimiento: new Date("1985-03-15"),
      edad: 39,
      genero: "Masculino",
      estado_civil: "Casado",
      ocupacion: "Contador",
      nivel_educativo: "Universitario"
    },
    antecedentes: {
      personales: {
        medicos: ["Hipertension arterial controlada"],
        quirurgicos: ["Apendicectomia (2010)"],
        alergias: ["Penicilina"],
        traumaticos: []
      },
      psiquiatricos: {
        previos: ["Episodio depresivo leve (2020)"],
        hospitalizaciones: [],
        intentos_suicidio: []
      },
      familiares: {
        psiquiatricos: ["Madre: Trastorno Depresivo Mayor"],
        medicos: ["Padre: Diabetes tipo 2"]
      }
    },
    habitos: {
      tabaco: { consume: false },
      alcohol: { consume: true, frecuencia: "Social, 1-2 veces/mes", cantidad: "2-3 cervezas" },
      drogas: { consume: false },
      ejercicio: "Irregular",
      sueno: "Insomnio de mantenimiento, duerme 4-5 horas"
    },
    red_apoyo: {
      familiar: "Buena - esposa e hijos apoyan tratamiento",
      social: "Moderada - pocos amigos cercanos",
      laboral: "Estresante - alta carga de trabajo"
    },
    diagnosticos_actuales: [
      { codigo: "F32.1", nombre: "Episodio depresivo moderado" },
      { codigo: "F41.1", nombre: "Trastorno de ansiedad generalizada" }
    ],
    tratamiento_actual: {
      farmacologico: [
        { medicamento: "Fluoxetina", dosis: "20mg", frecuencia: "1 vez al dia" }
      ],
      psicoterapia: "Terapia cognitivo-conductual semanal"
    },
    created_at: new Date(),
    updated_at: new Date()
  }
]);

// ================================================
// CREAR INDICES PARA OPTIMIZAR CONSULTAS
// ================================================
db.sesiones_terapia.createIndex({ "paciente_id": 1 });
db.sesiones_terapia.createIndex({ "fecha": -1 });
db.sesiones_terapia.createIndex({ "medico_id": 1 });
db.evaluaciones_psicologicas.createIndex({ "paciente_id": 1 });
db.historial_clinico.createIndex({ "paciente_id": 1 }, { unique: true });

// ================================================
// VERIFICACION DE DATOS CARGADOS
// ================================================
print("=".repeat(50));
print("MongoDB: Colecciones creadas exitosamente");
print("=".repeat(50));
print("Sesiones de terapia: " + db.sesiones_terapia.countDocuments());
print("Evaluaciones psicologicas: " + db.evaluaciones_psicologicas.countDocuments());
print("Historiales clinicos: " + db.historial_clinico.countDocuments());
print("=".repeat(50));
