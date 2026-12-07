const { execSync } = require('child_process');
const fs = require('fs');

const log = [];
try {
  log.push('=== Iniciando verificación Fase 2 ===');
  
  // 1. prisma generate
  log.push('\n--- Ejecutando prisma generate ---');
  const genOut = execSync('npx prisma generate', { cwd: 'backend', encoding: 'utf8', maxBuffer: 10*1024*1024 });
  log.push(genOut);
  
  // 2. prisma db push
  log.push('\n--- Ejecutando prisma db push ---');
  const pushOut = execSync('npx prisma db push', { cwd: 'backend', encoding: 'utf8', maxBuffer: 10*1024*1024 });
  log.push(pushOut);
  
  // 3. prisma db seed
  log.push('\n--- Ejecutando prisma db seed ---');
  const seedOut = execSync('npx prisma db seed', { cwd: 'backend', encoding: 'utf8', maxBuffer: 10*1024*1024 });
  log.push(seedOut);
  
  // 4. Verificar datos
  log.push('\n--- Verificando datos insertados ---');
  const { PrismaClient } = require('@prisma/client');
  const p = new PrismaClient();
  
  const roles = await p.role.findMany();
  log.push(`Roles: ${roles.length} (${roles.map(r => r.name).join(', ')})`);
  
  const users = await p.user.findMany();
  log.push(`Usuarios: ${users.length} (${users.map(u => `${u.name}(${u.email})`).join(', ')})`);
  
  const categories = await p.category.findMany();
  log.push(`Categorías: ${categories.length} (${categories.map(c => c.name).join(', ')})`);
  
  await p.\$disconnect();
  
  log.push('\n=== Fase 2 completada exitosamente ===');
  fs.writeFileSync('evidencias/fase2_output.txt', log.join('\n'));
  console.log(log.join('\n'));
} catch (e) {
  log.push('\n=== ERROR ===');
  log.push(e.message);
  log.push(e.stack);
  fs.writeFileSync('evidencias/fase2_error.txt', log.join('\n'));
  console.error(log.join('\n'));
  process.exit(1);
}
