const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGO_DB || 'hospital_psiquiatrico';

const client = new MongoClient(uri);
let db = null;

async function connectMongo() {
    try {
        await client.connect();
        db = client.db(dbName);
        console.log('Conectado a MongoDB');
        return db;
    } catch (error) {
        console.error('Error conectando a MongoDB:', error);
        throw error;
    }
}

function getDb() {
    if (!db) {
        throw new Error('MongoDB no está conectado');
    }
    return db;
}

async function closeMongo() {
    await client.close();
    console.log('Conexión a MongoDB cerrada');
}

module.exports = { connectMongo, getDb, closeMongo };
