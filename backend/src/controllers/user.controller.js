const prisma = require('../config/prisma');

// GET /api/users/support — técnicos activos con rol SOPORTE
async function listSupport(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'SOPORTE', active: true },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({ total: users.length, users });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listSupport };
