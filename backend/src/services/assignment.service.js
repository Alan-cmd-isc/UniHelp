const prisma = require('../config/prisma');
const { HttpError } = require('../utils/httpError');
const { PUBLIC_USER_SELECT } = require('../utils/selects');

const STATUSES = ['PENDIENTE', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CANCELADA'];

// GET /api/assignments/my-incidences
// Devuelve solo las incidencias asignadas al usuario autenticado.
// Orden: prioridad (CRITICA > ALTA > MEDIA > BAJA, según el orden del enum en MySQL) y luego más recientes.
async function myIncidences(user, query = {}) {
  const where = { assigneeId: user.id };

  if (query.status) {
    const status = String(query.status).toUpperCase();
    if (!STATUSES.includes(status)) {
      throw new HttpError(400, `Estado inválido. Valores permitidos: ${STATUSES.join(', ')}`);
    }
    where.status = status;
  }

  const incidences = await prisma.incidence.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, description: true, active: true } },
      reporter: { select: PUBLIC_USER_SELECT },
      _count: { select: { history: true } },
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
  });

  return incidences.map((incidence) => {
    const { _count, ...data } = incidence;
    return { ...data, historyCount: _count.history };
  });
}

module.exports = { myIncidences, STATUSES };
