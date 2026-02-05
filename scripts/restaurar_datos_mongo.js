// =====================================================
// RESTAURAR DATOS ORIGINALES - MongoDB
// =====================================================
// Ejecutar despues de la demo para limpiar
// mongosh --file scripts/restaurar_datos_mongo.js

db = db.getSiblingDB('hospital_psiquiatrico');

db.pacientes_completos.updateOne(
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

print('Datos restaurados en MongoDB');
printjson(db.pacientes_completos.findOne({ postgres_id: 1 }, {
    'datos_personales.nombre_completo': 1,
    'contacto.telefono': 1
}));
