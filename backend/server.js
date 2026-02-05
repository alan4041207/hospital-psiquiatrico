const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { connectMongo } = require('./config/mongodb');
const pool = require('./config/postgresql');
const routes = require('./routes');
const swaggerSpec = require('./config/swagger');
const autoSyncService = require('./services/autoSyncService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Hospital Psiquiatrico - API Docs'
}));

// Swagger JSON
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Rutas
app.use('/api', routes);

// Ruta de salud
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'OK', postgres: 'connected', timestamp: new Date() });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
async function startServer() {
    try {
        await connectMongo();
        console.log('Bases de datos conectadas');

        app.listen(PORT, async () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
            console.log(`Documentacion API: http://localhost:${PORT}/api-docs`);

            // Iniciar sincronizacion automatica
            console.log('\n=== SINCRONIZACION AUTOMATICA ===');
            console.log('Iniciando sistema de sincronizacion automatica...');
            await autoSyncService.updateConfig({ enabled: true });
            console.log('Sincronizacion automatica ACTIVA');
            console.log('- Intervalo: cada 2 minutos');
            console.log('- Deteccion y resolucion de conflictos: automatica');
            console.log('- Ver logs en: http://localhost:5173 > Sincronizacion');
            console.log('=================================\n');
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

startServer();
