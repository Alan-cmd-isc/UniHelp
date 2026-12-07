const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  try {
    const countRoles = await p.role.count();
    const countUsers = await p.user.count();
    const countCats = await p.category.count();
    
    console.log('RESULTADO_VERIFICACION:');
    console.log('Roles: ' + countRoles);
    console.log('Usuarios: ' + countUsers);
    console.log('Categorias: ' + countCats);
    
    if (countRoles === 5 && countUsers === 5 && countCats === 5) {
      console.log('ESTADO: EXITOSO - Todos los datos insertados correctamente');
    } else {
      console.log('ESTADO: INCOMPLETO - Faltan datos');
    }
  } catch (e) {
    console.error('ERROR_CONEXION:', e.message);
    process.exit(1);
  } finally {
    await p.$disconnect();
  }
}
main();
