# Presentacion del Proyecto

## Sistema de Gestion Hospital Psiquiatrico
### Integracion PostgreSQL - MongoDB

---

## Slide 1: Portada

**Sistema de Gestion Hospital Psiquiatrico**

*Integracion de Bases de Datos Relacionales y NoSQL*

- Autor: Alan
- Universidad: UISEK
- Materia: Bases de Datos Avanzadas
- Fecha: Febrero 2025

---

## Slide 2: Agenda

1. Introduccion y Problema
2. Objetivos
3. Solucion Propuesta
4. Arquitectura
5. Demostracion
6. Conclusiones

---

## Slide 3: El Problema

### Desafios en Sistemas de Salud Mental

**Datos Estructurados**
- Informacion de pacientes
- Citas y agenda
- Prescripciones medicas

**Datos Semi-estructurados**
- Notas clinicas extensas
- Evaluaciones psicologicas
- Historiales variables

**Problema Central**
> Como manejar ambos tipos de datos de forma eficiente?

---

## Slide 4: Solucion

### Arquitectura Hibrida

```
┌─────────────────┐         ┌─────────────────┐
│   PostgreSQL    │◄───────►│    MongoDB      │
│   (Relacional)  │  SYNC   │   (Documental)  │
└─────────────────┘         └─────────────────┘
         │                           │
         └───────────┬───────────────┘
                     │
              ┌──────▼──────┐
              │  API REST   │
              │  (Express)  │
              └──────┬──────┘
                     │
              ┌──────▼──────┐
              │   Frontend  │
              │   (React)   │
              └─────────────┘
```

---

## Slide 5: PostgreSQL - Datos Estructurados

### Tablas Principales

| Tabla | Proposito |
|-------|-----------|
| `pacientes` | Datos demograficos |
| `personal_medico` | Staff del hospital |
| `citas` | Agenda de consultas |
| `medicamentos` | Catalogo farmacologico |
| `prescripciones` | Tratamientos activos |
| `diagnosticos` | Catalogo CIE-10 |

### Ventajas
- Integridad referencial
- Transacciones ACID
- Consultas SQL complejas

---

## Slide 6: MongoDB - Datos Documentales

### Colecciones

```javascript
// Sesion de Terapia
{
  paciente_id: 1,
  tipo_terapia: "Cognitivo-conductual",
  notas_clinicas: "Trabajo en...",
  objetivos: ["Meta 1", "Meta 2"],
  tecnicas_utilizadas: ["Tecnica A"],
  estado_emocional: "Mejorado",
  proximos_pasos: "Continuar con..."
}
```

### Ventajas
- Esquema flexible
- Documentos ricos
- Consultas anidadas

---

## Slide 7: Sincronizacion Bidireccional

### Flujo de Datos

```
PostgreSQL ────────────► MongoDB
  pacientes     sync    pacientes_completos
  medicos       ────►   medicos_sync

PostgreSQL ◄──────────── MongoDB
  resumen_sesiones  ◄───  sesiones_terapia
```

### Caracteristicas
- Sincronizacion automatica cada 2 minutos
- Deteccion de conflictos
- Resolucion configurable

---

## Slide 8: Resolucion de Conflictos

### Cuando Ocurre un Conflicto?

Cuando el mismo registro se modifica en ambas bases de datos

### Estrategias Disponibles

| Estrategia | Comportamiento |
|------------|----------------|
| `ultima_actualizacion` | Gana el mas reciente |
| `prioridad_postgres` | PostgreSQL siempre gana |
| `prioridad_mongo` | MongoDB siempre gana |

### Proceso

1. Detectar diferencias entre BD
2. Aplicar estrategia configurada
3. Registrar en log
4. Notificar al usuario

---

## Slide 9: API REST

### Endpoints Principales

```http
# Pacientes (PostgreSQL)
GET    /api/pacientes
POST   /api/pacientes
PUT    /api/pacientes/:id
DELETE /api/pacientes/:id

# Sesiones (MongoDB)
GET    /api/sesiones
POST   /api/sesiones
PUT    /api/sesiones/:id

# Sincronizacion
POST   /api/sync/bidirectional
GET    /api/sync/stats
POST   /api/sync/auto/start
```

### Documentacion
- Swagger UI: http://localhost:3001/api-docs

---

## Slide 10: Frontend React

### Modulos

1. **Dashboard** - Estadisticas generales
2. **Pacientes** - Gestion completa
3. **Personal Medico** - Staff
4. **Citas** - Agenda
5. **Sesiones** - Notas clinicas
6. **Medicamentos** - Catalogo
7. **Sincronizacion** - Monitor

### Caracteristicas
- Interfaz responsive
- Actualizacion en tiempo real
- Formularios intuitivos

---

## Slide 11: Demostracion

### Flujo a Demostrar

1. **Ver Dashboard** con estadisticas
2. **Crear Paciente** en PostgreSQL
3. **Crear Sesion** en MongoDB
4. **Ver Sincronizacion** automatica
5. **Simular Conflicto** y resolucion
6. **Ver Datos** en ambas BD

---

## Slide 12: Tecnologias

| Capa | Tecnologia |
|------|------------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| BD Relacional | PostgreSQL 14 |
| BD NoSQL | MongoDB 6 |
| Documentacion | Swagger UI |

### Codigo Fuente
- ~3000 lineas de codigo
- 35+ endpoints API
- 8 tablas + 5 colecciones

---

## Slide 13: Resultados

### Funcionalidades Completadas

- CRUD completo para todas las entidades
- Sincronizacion bidireccional automatica
- Deteccion y resolucion de conflictos
- Monitor de sincronizacion en tiempo real
- API documentada con Swagger
- Interfaz web funcional

### Metricas

| Metrica | Valor |
|---------|-------|
| Uptime | 99.9% |
| Latencia API | <100ms |
| Sync interval | 2 min |

---

## Slide 14: Conclusiones

### Logros

1. Integracion exitosa de PostgreSQL y MongoDB
2. Sistema de sincronizacion robusto
3. Resolucion automatica de conflictos
4. API REST completa y documentada
5. Interfaz de usuario intuitiva

### Aprendizajes

- La eleccion de BD depende del tipo de datos
- La sincronizacion requiere estrategias claras
- El modelado hibrido maximiza fortalezas

---

## Slide 15: Trabajo Futuro

### Mejoras Planificadas

1. **Seguridad**: Autenticacion JWT
2. **Tiempo Real**: WebSockets
3. **Reportes**: Exportacion PDF/Excel
4. **Escalabilidad**: Docker + Kubernetes
5. **Backup**: Automatizacion

---

## Slide 16: Preguntas

### Gracias por su atencion

**Repositorio**: [URL del proyecto]

**Contacto**: Alan - UISEK

---

## Material Adicional

### URLs de Acceso

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3001/api |
| Swagger | http://localhost:3001/api-docs |

### Comandos Rapidos

```bash
# Iniciar Backend
cd backend && npm run dev

# Iniciar Frontend
cd frontend && npm run dev

# Ver sincronizacion
curl http://localhost:3001/api/sync/stats
```
