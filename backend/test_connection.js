const { PrismaClient } = require('@prisma/client');

async function main() {
  const p = new PrismaClient();
  try {
    // Intentar una operación simple
    const count = await p.role.count();
    console.log('CONEXION_OK: Roles en BD = ' + count);
    await p.$disconnect();
    process.exit(0);
  } catch (e) {
    console.error('CONEXION_ERROR: ' + e.message);
    await p.$disconnect();
    process.exit(1);
  }
}

setTimeout(() => {
  console.error('TIMEOUT: La conexión tardó demasiado');
  process.exit(2);
}, 15000);

main();
