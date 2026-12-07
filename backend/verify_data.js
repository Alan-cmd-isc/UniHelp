const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  try {
    const roles = await p.role.findMany();
    console.log('ROLES (' + roles.length + '):');
    roles.forEach(r => console.log('  - ' + r.name + ' (' + r.id + ')'));

    const users = await p.user.findMany();
    console.log('USUARIOS (' + users.length + '):');
    users.forEach(u => console.log('  - ' + u.email + ' | ' + u.name + ' | activo: ' + u.active));

    const cats = await p.category.findMany();
    console.log('CATEGORIAS (' + cats.length + '):');
    cats.forEach(c => console.log('  - ' + c.name + ' | activo: ' + c.active));

    console.log('\nVERIFICACION COMPLETADA EXITOSAMENTE');
  } catch (e) {
    console.error('ERROR:', e.message);
    process.exit(1);
  } finally {
    await p.$disconnect();
  }
}
main();
