// =====================================================
// SCRIPT DE DEMOSTRACION DE CONFLICTO - MongoDB
// =====================================================
// Este script modifica un paciente en MongoDB
// Ejecutar: mongosh --file scripts/demo_conflicto_mongo.js

db = db.getSiblingDB('hospital_psiquiatrico');

print('=== ANTES DEL CONFLICTO ===');
printjson(db.pacientes_completos.findOne({ postgres_id: 1 }, {
    'datos_personales.nombre_completo': 1,
    'contacto.telefono': 1,
    'metadata.updated_at': 1
}));

// Crear conflicto: modificar en MongoDB
db.pacientes_completos.updateOne(
    { postgres_id: 1 },
    {
        $set: {
            'datos_personales.nombre': 'Juan-MONGODB',
            'datos_personales.nombre_completo': 'Juan-MONGODB Perez',
            'contacto.telefono': '0992222222',
            'metadata.updated_at': new Date(),
            'metadata.nota_conflicto': 'CONFLICTO: Modificado en MongoDB'
        }
    }
);

print('\n=== DESPUES DE MODIFICAR EN MONGODB ===');
printjson(db.pacientes_completos.findOne({ postgres_id: 1 }, {
    'datos_personales.nombre_completo': 1,
    'contacto.telefono': 1,
    'metadata.updated_at': 1,
    'metadata.nota_conflicto': 1
}));

print('\n');
print('='.repeat(60));
print('CONFLICTO CREADO');
print('='.repeat(60));
print('\nPostgreSQL tiene: Juan-POSTGRES, telefono: 0991111111');
print('MongoDB tiene:    Juan-MONGODB,  telefono: 0992222222');
print('\nVe al frontend > Sincronizacion > Resolucion de Conflictos');
print('Entidad: Pacientes, ID: 1, elige estrategia y resuelve.');
print('='.repeat(60));
