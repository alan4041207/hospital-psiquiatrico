/**
 * SCRIPT DE DEMOSTRACION DE CONFLICTOS
 *
 * Este script simula un conflicto entre PostgreSQL y MongoDB
 * para demostrar el sistema de resolucion de conflictos.
 *
 * Uso: node scripts/simular_conflicto.js
 */

const { Pool } = require('pg');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const pgPool = new Pool({
    host: process.env.PG_HOST || 'localhost',
    port: process.env.PG_PORT || 5432,
    database: process.env.PG_DATABASE || 'hospital_psiquiatrico',
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || 'postgres'
});

const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017';
const mongoDbName = 'hospital_psiquiatrico';

async function simularConflicto() {
    console.log('='.repeat(60));
    console.log('SIMULADOR DE CONFLICTOS - Hospital Psiquiatrico');
    console.log('='.repeat(60));

    let mongoClient;

    try {
        // Conectar a MongoDB
        mongoClient = new MongoClient(mongoUrl);
        await mongoClient.connect();
        const mongoDb = mongoClient.db(mongoDbName);

        // 1. Obtener datos originales
        console.log('\n[PASO 1] Obteniendo datos originales del paciente ID=1...\n');

        const pgOriginal = await pgPool.query('SELECT * FROM pacientes WHERE id = 1');
        const mongoOriginal = await mongoDb.collection('pacientes_completos').findOne({ postgres_id: 1 });

        if (pgOriginal.rows.length === 0) {
            console.log('ERROR: No existe paciente con ID=1 en PostgreSQL');
            console.log('Ejecuta primero: psql -f database/postgresql/data.sql');
            return;
        }

        console.log('PostgreSQL Original:');
        console.log(`  Nombre: ${pgOriginal.rows[0].nombre} ${pgOriginal.rows[0].apellido}`);
        console.log(`  Telefono: ${pgOriginal.rows[0].telefono}`);

        if (mongoOriginal) {
            console.log('\nMongoDB Original:');
            console.log(`  Nombre: ${mongoOriginal.datos_personales?.nombre_completo || 'No sincronizado'}`);
            console.log(`  Telefono: ${mongoOriginal.contacto?.telefono || 'No sincronizado'}`);
        } else {
            console.log('\nMongoDB: No hay datos sincronizados. Sincronizando...');
            // Primero sincronizar
            const syncResult = await fetch('http://localhost:3001/api/sync/pg-to-mongo/pacientes', { method: 'POST' });
            console.log('Sincronizacion completada.');
        }

        // 2. Modificar en PostgreSQL
        console.log('\n[PASO 2] Modificando datos en PostgreSQL...\n');

        const timestampPG = new Date();
        await pgPool.query(`
            UPDATE pacientes
            SET nombre = 'Juan-PG',
                telefono = '0991111111',
                observaciones = 'Modificado en PostgreSQL para demo de conflicto',
                updated_at = $1
            WHERE id = 1
        `, [timestampPG]);

        console.log('PostgreSQL Modificado:');
        console.log('  Nombre: Juan-PG');
        console.log('  Telefono: 0991111111');
        console.log(`  Timestamp: ${timestampPG.toISOString()}`);

        // 3. Modificar en MongoDB (con timestamp diferente)
        console.log('\n[PASO 3] Modificando datos en MongoDB (2 segundos despues)...\n');

        // Esperar 2 segundos para tener timestamps diferentes
        await new Promise(resolve => setTimeout(resolve, 2000));

        const timestampMongo = new Date();
        await mongoDb.collection('pacientes_completos').updateOne(
            { postgres_id: 1 },
            {
                $set: {
                    'datos_personales.nombre': 'Juan-MONGO',
                    'datos_personales.nombre_completo': 'Juan-MONGO Perez',
                    'contacto.telefono': '0992222222',
                    'metadata.updated_at': timestampMongo,
                    'metadata.nota_conflicto': 'Modificado en MongoDB para demo de conflicto'
                }
            }
        );

        console.log('MongoDB Modificado:');
        console.log('  Nombre: Juan-MONGO');
        console.log('  Telefono: 0992222222');
        console.log(`  Timestamp: ${timestampMongo.toISOString()}`);

        // 4. Mostrar el conflicto
        console.log('\n' + '='.repeat(60));
        console.log('CONFLICTO CREADO EXITOSAMENTE');
        console.log('='.repeat(60));

        console.log('\n ESTADO ACTUAL:');
        console.log('┌─────────────────┬────────────────────┬────────────────────┐');
        console.log('│ Campo           │ PostgreSQL         │ MongoDB            │');
        console.log('├─────────────────┼────────────────────┼────────────────────┤');
        console.log('│ Nombre          │ Juan-PG            │ Juan-MONGO         │');
        console.log('│ Telefono        │ 0991111111         │ 0992222222         │');
        console.log('│ Timestamp       │ ' + timestampPG.toLocaleTimeString().padEnd(18) + ' │ ' + timestampMongo.toLocaleTimeString().padEnd(18) + ' │');
        console.log('└─────────────────┴────────────────────┴────────────────────┘');

        console.log('\n PARA RESOLVER EL CONFLICTO:');
        console.log('');
        console.log('1. Abre el frontend: http://localhost:5173');
        console.log('2. Ve a la seccion "Sincronizacion"');
        console.log('3. En "Resolucion de Conflictos":');
        console.log('   - Entidad: Pacientes');
        console.log('   - ID: 1');
        console.log('   - Estrategia: (elige una)');
        console.log('     * "Ultima Actualizacion" -> MongoDB gana (timestamp mas reciente)');
        console.log('     * "Prioridad PostgreSQL" -> PostgreSQL sobrescribe');
        console.log('     * "Prioridad MongoDB" -> MongoDB sobrescribe');
        console.log('4. Clic en "Resolver Conflicto"');
        console.log('');
        console.log('O usa la API directamente:');
        console.log('');
        console.log('curl -X POST http://localhost:3001/api/sync/resolve-conflict \\');
        console.log('  -H "Content-Type: application/json" \\');
        console.log('  -d \'{"entidad":"pacientes","id":1,"strategy":"ultima_actualizacion"}\'');
        console.log('');

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pgPool.end();
        if (mongoClient) await mongoClient.close();
    }
}

// Funcion para restaurar datos originales
async function restaurarDatos() {
    console.log('\nRestaurando datos originales...');

    let mongoClient;

    try {
        mongoClient = new MongoClient(mongoUrl);
        await mongoClient.connect();
        const mongoDb = mongoClient.db(mongoDbName);

        // Restaurar PostgreSQL
        await pgPool.query(`
            UPDATE pacientes
            SET nombre = 'Juan',
                telefono = '0987654321',
                observaciones = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = 1
        `);

        // Restaurar MongoDB
        await mongoDb.collection('pacientes_completos').updateOne(
            { postgres_id: 1 },
            {
                $set: {
                    'datos_personales.nombre': 'Juan',
                    'datos_personales.nombre_completo': 'Juan Perez',
                    'contacto.telefono': '0987654321',
                    'metadata.updated_at': new Date()
                },
                $unset: {
                    'metadata.nota_conflicto': ''
                }
            }
        );

        console.log('Datos restaurados a valores originales.');

    } finally {
        await pgPool.end();
        if (mongoClient) await mongoClient.close();
    }
}

// Ejecutar
const args = process.argv.slice(2);
if (args.includes('--restaurar') || args.includes('-r')) {
    restaurarDatos();
} else {
    simularConflicto();
}
