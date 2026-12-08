const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Categorías iniciales del catálogo (T08 / T11)
const CATEGORIES = [
  { name: 'Equipos de cómputo', description: 'Computadoras, laptops, impresoras, escáneres, etc.' },
  { name: 'Internet/Red', description: 'Conectividad a internet, Wi-Fi, cableado, routers.' },
  { name: 'Proyectores/Audiovisual', description: 'Proyectores, pantallas, sistemas de sonido.' },
  { name: 'Mobiliario', description: 'Sillas, mesas, pizarras, estanterías.' },
  { name: 'Infraestructura', description: 'Iluminación, aires acondicionados, puertas, baños, eléctrico, plomería.' },
];

// Un usuario de prueba por cada rol del enum Role
const USERS = [
  { name: 'Admin Sistema', email: 'admin@unihelp.edu', role: 'ADMINISTRADOR', area: null },
  { name: 'Coordinador Académico', email: 'coordinador@unihelp.edu', role: 'COORDINADOR', area: 'Académica' },
  { name: 'Soporte Técnico', email: 'soporte@unihelp.edu', role: 'SOPORTE', area: null },
  { name: 'Docente Prueba', email: 'docente@unihelp.edu', role: 'DOCENTE', area: null },
  { name: 'Alumno Prueba', email: 'alumno@unihelp.edu', role: 'ALUMNO', area: null },
];

const DEFAULT_PASSWORD = 'Admin123!';

async function main() {
  // 1. Categorías iniciales (idempotente por nombre único)
  for (const category of CATEGORIES) {
    const created = await prisma.category.upsert({
      where: { name: category.name },
      update: { description: category.description, active: true },
      create: category,
    });
    console.log(`Categoría lista: ${created.name} (id ${created.id})`);
  }

  // 2. Usuarios de prueba, uno por rol, con contraseña cifrada con bcrypt
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  for (const user of USERS) {
    const created = await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, area: user.area, active: true },
      create: {
        name: user.name,
        email: user.email,
        password: passwordHash,
        role: user.role,
        area: user.area,
        active: true,
      },
    });
    console.log(`Usuario listo: ${created.email} — rol ${created.role} (id ${created.id})`);
  }

  // 3. Verificación final de datos iniciales
  const [totalCategories, totalUsers] = await Promise.all([
    prisma.category.count(),
    prisma.user.count(),
  ]);

  console.log('---------------------------------------------');
  console.log(`Categorías en base de datos: ${totalCategories}`);
  console.log(`Usuarios en base de datos:  ${totalUsers}`);
  console.log(`Contraseña de los usuarios de prueba: ${DEFAULT_PASSWORD}`);
  console.log('Seed completado exitosamente.');
}

main()
  .catch((error) => {
    console.error('Error en seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
