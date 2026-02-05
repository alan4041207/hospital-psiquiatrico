const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.PG_HOST || 'localhost',
    port: process.env.PG_PORT || 5432,
    database: process.env.PG_DATABASE || 'hospital_psiquiatrico',
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

pool.on('connect', async (client) => {
    await client.query('SET client_encoding = \'UTF8\'');
    console.log('Conectado a PostgreSQL (UTF-8)');
});

pool.on('error', (err) => {
    console.error('Error en PostgreSQL:', err);
});

module.exports = pool;
