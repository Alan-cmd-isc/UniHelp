const { PrismaClient } = require('@prisma/client');

// Cliente Prisma único para toda la aplicación (MySQL)
const prisma = new PrismaClient();

module.exports = prisma;
