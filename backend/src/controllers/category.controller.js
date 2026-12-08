const prisma = require('../config/prisma');

// GET /api/categories — categorías activas ordenadas por nombre
async function listActive(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      where: { active: true },
      select: { id: true, name: true, description: true, active: true },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({ total: categories.length, categories });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listActive };
