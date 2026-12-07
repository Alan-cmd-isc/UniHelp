const { MongoClient } = require('mongodb');

async function main() {
  // Probar sin replicaSet
  const uri1 = 'mongodb://127.0.0.1:27017/unihelp';
  try {
    const c = new MongoClient(uri1, { serverSelectionTimeoutMS: 5000 });
    await c.connect();
    console.log('CONEXION_SIN_REPLICASET: OK');
    const collections = await c.db().listCollections().toArray();
    console.log('COLECCIONES:', collections.map(c => c.name));
    await c.close();
  } catch (e) {
    console.error('CONEXION_SIN_REPLICASET_ERROR:', e.message);
  }
  
  // Probar con replicaSet
  const uri2 = 'mongodb://127.0.0.1:27017/unihelp?replicaSet=rs0';
  try {
    const c = new MongoClient(uri2, { serverSelectionTimeoutMS: 5000 });
    await c.connect();
    console.log('CONEXION_CON_REPLICASET: OK');
    await c.close();
  } catch (e) {
    console.error('CONEXION_CON_REPLICASET_ERROR:', e.message);
  }
}

main();
