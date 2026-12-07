const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // 1. Crear roles
  const roles = ['ALUMNO', 'DOCENTE', 'SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'];
  const createdRoles = {};
  for (const name of roles) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    createdRoles[name] = role.id;
    console.log(`Rol creado/actualizado: ${name} (${role.id})`);
  }

  // 2. Crear categorías
  const categories = [
    { name: 'Equipos de cómputo', description: 'Computadoras, laptops, impresoras, escáneres, etc.' },
    { name: 'Internet/Red', description: 'Conectividad a internet, Wi-Fi, cableado, routers.' },
    { name: 'Proyectores/Audiovisual', description: 'Proyectores, pantallas, sistemas de sonido.' },
    { name: 'Mobiliario', description: 'Sillas, mesas, pizarras, estanterías.' },
    { name: 'Infraestructura', description: 'Iluminación, aires acondicionados, puertas, baños, eléctrico, plomería.' },
  ];
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: { ...cat },
    });
    console.log(`Categoría creada/actualizada: ${cat.name}`);
  }

  // 3. Crear usuarios de prueba (uno por rol)
  const users = [
    { name: 'Admin Sistema', email: 'admin@unihelp.edu', password: 'Admin123!', role: 'ADMINISTRADOR', area: null },
    { name: 'Coordinador Académico', email: 'coordinador@unihelp.edu', password: 'Admin123!', role: 'COORDINADOR', area: 'Académica' },
    { name: 'Soporte Técnico', email: 'soporte@unihelp.edu', password: 'Admin123!', role: 'SOPORTE', area: null },
    { name: 'Docente Prueba', email: 'docente@unihelp.edu', password: 'Admin123!', role: 'DOCENTE', area: null },
    { name: 'Alumno Prueba', email: 'alumno@unihelp.edu', password: 'Admin123!', role: 'ALUMNO', area: null },
  ];

  for (const u of users) {
    const hashedPassword = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        password: hashedPassword,
        roleId: createdRoles[u.role],
        area: u.area,
        active: true,
      },
    });
    console.log(`Usuario creado/actualizado: ${u.email} (${u.role})`);
  }

  console.log('Seed completado exitosamente.');
}

main()
  .catch((e) => {
    console.error('Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
