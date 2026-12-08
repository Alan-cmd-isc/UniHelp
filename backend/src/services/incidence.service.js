const prisma = require('../config/prisma');
const { HttpError } = require('../utils/httpError');
const { PUBLIC_USER_SELECT } = require('../utils/selects');
const { STATUSES, assertStatusChange } = require('../utils/stateMachine');

const PRIORITIES = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];

// Campos públicos del actor que se incluyen en el historial
const ACTOR_SELECT = { id: true, name: true, role: true };

const INCIDENCE_INCLUDE = {
  category: { select: { id: true, name: true, description: true, active: true } },
  reporter: { select: PUBLIC_USER_SELECT },
  assignee: { select: PUBLIC_USER_SELECT },
};

const DETAIL_INCLUDE = {
  ...INCIDENCE_INCLUDE,
  history: {
    orderBy: { createdAt: 'asc' },
    include: { user: { select: PUBLIC_USER_SELECT } },
  },
};

function toInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

// Visibilidad de listado según matriz_actores.md
function visibilityFilter(user) {
  switch (user.role) {
    case 'ALUMNO':
    case 'DOCENTE':
      return { reporterId: user.id };
    case 'SOPORTE':
      return { OR: [{ assigneeId: user.id }, { status: 'PENDIENTE' }] };
    case 'COORDINADOR':
    case 'ADMINISTRADOR':
      return {};
    default:
      throw new HttpError(403, 'Rol no reconocido para consultar incidencias');
  }
}

// Visibilidad de una incidencia concreta
function canView(incidence, user) {
  switch (user.role) {
    case 'ALUMNO':
    case 'DOCENTE':
      return incidence.reporterId === user.id;
    case 'SOPORTE':
      return incidence.assigneeId === user.id || incidence.status === 'PENDIENTE';
    case 'COORDINADOR':
    case 'ADMINISTRADOR':
      return true;
    default:
      return false;
  }
}

async function create(user, body = {}) {
  const errors = [];

  const title = body.title && String(body.title).trim();
  const description = body.description && String(body.description).trim();
  const location = body.location && String(body.location).trim();
  const categoryId = toInt(body.categoryId);
  const priority = body.priority ? String(body.priority).trim().toUpperCase() : 'MEDIA';

  if (!title) errors.push('El título es obligatorio');
  if (!description) errors.push('La descripción es obligatoria');
  if (!location) errors.push('La ubicación (aula/laboratorio) es obligatoria');
  if (!categoryId) errors.push('La categoría es obligatoria y debe ser un id válido');
  if (!PRIORITIES.includes(priority)) {
    errors.push(`Prioridad inválida. Valores permitidos: ${PRIORITIES.join(', ')}`);
  }

  if (errors.length > 0) {
    throw new HttpError(400, errors.join('. '));
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category || !category.active) {
    throw new HttpError(400, 'La categoría no existe o está inactiva');
  }

  return prisma.$transaction(async (tx) => {
    const incidence = await tx.incidence.create({
      data: {
        title,
        description,
        location,
        priority,
        status: 'PENDIENTE',
        categoryId,
        reporterId: user.id,
      },
      include: INCIDENCE_INCLUDE,
    });

    await tx.incidenceHistory.create({
      data: {
        incidenceId: incidence.id,
        userId: user.id,
        previousStatus: null,
        newStatus: 'PENDIENTE',
        comment: 'Incidencia registrada con estado inicial PENDIENTE',
      },
    });

    return incidence;
  });
}

async function list(user, query = {}) {
  const conditions = [];

  const visibility = visibilityFilter(user);
  if (Object.keys(visibility).length > 0) conditions.push(visibility);

  if (query.status) {
    const status = String(query.status).toUpperCase();
    if (!STATUSES.includes(status)) {
      throw new HttpError(400, `Estado inválido. Valores permitidos: ${STATUSES.join(', ')}`);
    }
    conditions.push({ status });
  }

  if (query.priority) {
    const priority = String(query.priority).toUpperCase();
    if (!PRIORITIES.includes(priority)) {
      throw new HttpError(400, `Prioridad inválida. Valores permitidos: ${PRIORITIES.join(', ')}`);
    }
    conditions.push({ priority });
  }

  if (query.categoryId) {
    const categoryId = toInt(query.categoryId);
    if (!categoryId) throw new HttpError(400, 'El filtro categoryId debe ser un id válido');
    conditions.push({ categoryId });
  }

  if (query.search && String(query.search).trim()) {
    const search = String(query.search).trim();
    conditions.push({
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ],
    });
  }

  const where = conditions.length > 0 ? { AND: conditions } : {};

  const incidences = await prisma.incidence.findMany({
    where,
    include: INCIDENCE_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

  return incidences;
}

async function getById(user, id) {
  const incidenceId = toInt(id);
  if (!incidenceId) throw new HttpError(400, 'El id de la incidencia debe ser un número válido');

  const incidence = await prisma.incidence.findUnique({
    where: { id: incidenceId },
    include: DETAIL_INCLUDE,
  });

  if (!incidence) {
    throw new HttpError(404, 'Incidencia no encontrada');
  }

  if (!canView(incidence, user)) {
    throw new HttpError(403, 'No tiene permisos para ver esta incidencia');
  }

  const { history, ...data } = incidence;
  return { ...data, histories: history };
}

async function assign(actor, id, body = {}) {
  const incidence = await getRawIncidence(id);

  if (incidence.status === 'RESUELTA' || incidence.status === 'CANCELADA') {
    throw new HttpError(400, 'No se puede asignar una incidencia resuelta o cancelada');
  }

  const assigneeId = toInt(body.assigneeId);
  if (!assigneeId) {
    throw new HttpError(400, 'El assigneeId es obligatorio y debe ser un id válido');
  }

  const assignee = await prisma.user.findUnique({ where: { id: assigneeId } });
  if (!assignee || assignee.role !== 'SOPORTE') {
    throw new HttpError(400, 'El técnico asignado debe ser un usuario con rol SOPORTE');
  }
  if (!assignee.active) {
    throw new HttpError(400, 'El técnico asignado está inactivo');
  }

  const newStatus = incidence.status === 'PENDIENTE' ? 'ASIGNADA' : incidence.status;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.incidence.update({
      where: { id: incidence.id },
      data: { assigneeId: assignee.id, status: newStatus },
      include: INCIDENCE_INCLUDE,
    });

    await tx.incidenceHistory.create({
      data: {
        incidenceId: incidence.id,
        userId: actor.id,
        previousStatus: incidence.status,
        newStatus,
        comment: `Asignada al técnico ${assignee.name} (${assignee.email})`,
      },
    });

    return updated;
  });
}

async function getRawIncidence(id) {
  const incidenceId = toInt(id);
  if (!incidenceId) throw new HttpError(400, 'El id de la incidencia debe ser un número válido');

  const incidence = await prisma.incidence.findUnique({ where: { id: incidenceId } });
  if (!incidence) throw new HttpError(404, 'Incidencia no encontrada');

  return incidence;
}

async function updateStatus(actor, id, body = {}) {
  const incidence = await getRawIncidence(id);

  const newStatus = body.status ? String(body.status).trim().toUpperCase() : null;
  if (!newStatus || !STATUSES.includes(newStatus)) {
    throw new HttpError(400, `Estado inválido. Valores permitidos: ${STATUSES.join(', ')}`);
  }

  const comment = body.comment && String(body.comment).trim() ? String(body.comment).trim() : null;

  // Propiedad/asignación según matriz_actores.md (el flujo y los roles los valida la máquina de estados)
  if (actor.role === 'ALUMNO' || actor.role === 'DOCENTE') {
    if (incidence.reporterId !== actor.id) {
      throw new HttpError(403, 'Solo puede gestionar sus propias incidencias');
    }
  } else if (actor.role === 'SOPORTE') {
    if (incidence.assigneeId !== actor.id) {
      throw new HttpError(403, 'Solo puede actualizar incidencias asignadas a usted');
    }
  } else if (actor.role !== 'COORDINADOR' && actor.role !== 'ADMINISTRADOR') {
    throw new HttpError(403, 'Rol no autorizado para cambiar el estado');
  }

  // Máquina de estados centralizada (T29): transiciones, roles y comentario obligatorio
  assertStatusChange({
    from: incidence.status,
    to: newStatus,
    role: actor.role,
    comment,
  });

  return prisma.$transaction(async (tx) => {
    const updated = await tx.incidence.update({
      where: { id: incidence.id },
      data: { status: newStatus },
      include: INCIDENCE_INCLUDE,
    });

    await tx.incidenceHistory.create({
      data: {
        incidenceId: incidence.id,
        userId: actor.id,
        previousStatus: incidence.status,
        newStatus,
        comment,
      },
    });

    return updated;
  });
}

// COMENTARIOS OPERATIVOS: nota de seguimiento sin cambiar el estado (T30)
async function addComment(actor, id, body = {}) {
  const incidence = await getRawIncidence(id);

  // Visibilidad y autoría según matriz_actores.md
  if (!canView(incidence, actor)) {
    throw new HttpError(403, 'No tiene permisos para comentar esta incidencia');
  }

  if (actor.role === 'ALUMNO' || actor.role === 'DOCENTE') {
    if (incidence.reporterId !== actor.id) {
      throw new HttpError(403, 'Solo puede comentar sus propias incidencias');
    }
  } else if (actor.role === 'SOPORTE') {
    if (incidence.assigneeId !== actor.id) {
      throw new HttpError(403, 'Solo puede comentar incidencias asignadas a usted');
    }
  } else if (actor.role !== 'COORDINADOR' && actor.role !== 'ADMINISTRADOR') {
    throw new HttpError(403, 'Rol no autorizado para comentar incidencias');
  }

  if (incidence.status === 'RESUELTA' || incidence.status === 'CANCELADA') {
    throw new HttpError(400, 'No se pueden agregar comentarios a una incidencia resuelta o cancelada');
  }

  const comment = body.comment && String(body.comment).trim() ? String(body.comment).trim() : null;
  if (!comment) {
    throw new HttpError(400, 'El comentario es obligatorio');
  }

  return prisma.incidenceHistory.create({
    data: {
      incidenceId: incidence.id,
      userId: actor.id,
      previousStatus: incidence.status,
      newStatus: incidence.status,
      comment,
    },
    include: { user: { select: ACTOR_SELECT } },
  });
}

// HISTORIAL: línea de tiempo cronológica de la incidencia (T31)
async function getHistory(actor, id) {
  const incidence = await getRawIncidence(id);

  if (!canView(incidence, actor)) {
    throw new HttpError(403, 'No tiene permisos para ver el historial de esta incidencia');
  }

  return prisma.incidenceHistory.findMany({
    where: { incidenceId: incidence.id },
    orderBy: { createdAt: 'asc' },
    include: { user: { select: ACTOR_SELECT } },
  });
}

// AUTOASIGNACIÓN: el técnico de soporte toma una incidencia PENDIENTE sin asignar
async function selfAssign(actor, id) {
  const incidence = await getRawIncidence(id);

  if (incidence.assigneeId !== null || incidence.status !== 'PENDIENTE') {
    throw new HttpError(
      409,
      'La incidencia ya no está disponible: solo se pueden tomar incidencias en estado PENDIENTE y sin técnico asignado',
    );
  }

  return prisma.$transaction(async (tx) => {
    // Actualización condicional para evitar que dos técnicos tomen la misma incidencia
    const result = await tx.incidence.updateMany({
      where: { id: incidence.id, status: 'PENDIENTE', assigneeId: null },
      data: { assigneeId: actor.id, status: 'ASIGNADA' },
    });

    if (result.count === 0) {
      throw new HttpError(409, 'La incidencia fue tomada por otro técnico');
    }

    await tx.incidenceHistory.create({
      data: {
        incidenceId: incidence.id,
        userId: actor.id,
        previousStatus: 'PENDIENTE',
        newStatus: 'ASIGNADA',
        comment: `Autoasignación: el técnico ${actor.email} tomó la incidencia`,
      },
    });

    return tx.incidence.findUnique({
      where: { id: incidence.id },
      include: INCIDENCE_INCLUDE,
    });
  });
}

function countBy(rows, key, values) {
  return values.map((value) => {
    const row = rows.find((item) => item[key] === value);
    return { [key]: value, count: row ? row._count._all : 0 };
  });
}

// MÉTRICAS del dashboard respetando la visibilidad por rol
async function stats(user) {
  if (user.role === 'ALUMNO' || user.role === 'DOCENTE') {
    const where = { reporterId: user.id };
    const [total, statusRows, priorityRows] = await Promise.all([
      prisma.incidence.count({ where }),
      prisma.incidence.groupBy({ by: ['status'], where, _count: { _all: true } }),
      prisma.incidence.groupBy({ by: ['priority'], where, _count: { _all: true } }),
    ]);

    return {
      role: user.role,
      scope: 'own',
      totals: { total, reportedByMe: total },
      byStatus: countBy(statusRows, 'status', STATUSES),
      byPriority: countBy(priorityRows, 'priority', PRIORITIES),
    };
  }

  if (user.role === 'SOPORTE') {
    const assignedWhere = { assigneeId: user.id };
    const [assignedToMe, availablePending, resolvedByMe, statusRows, priorityRows] = await Promise.all([
      prisma.incidence.count({ where: assignedWhere }),
      prisma.incidence.count({ where: { status: 'PENDIENTE', assigneeId: null } }),
      prisma.incidence.count({ where: { assigneeId: user.id, status: 'RESUELTA' } }),
      prisma.incidence.groupBy({ by: ['status'], where: assignedWhere, _count: { _all: true } }),
      prisma.incidence.groupBy({ by: ['priority'], where: assignedWhere, _count: { _all: true } }),
    ]);

    return {
      role: user.role,
      scope: 'assigned',
      totals: { assignedToMe, availablePending, resolvedByMe },
      byStatus: countBy(statusRows, 'status', STATUSES),
      byPriority: countBy(priorityRows, 'priority', PRIORITIES),
    };
  }

  if (user.role === 'COORDINADOR' || user.role === 'ADMINISTRADOR') {
    const [total, statusRows, priorityRows, categories, categoryRows] = await Promise.all([
      prisma.incidence.count(),
      prisma.incidence.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.incidence.groupBy({ by: ['priority'], _count: { _all: true } }),
      prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
      prisma.incidence.groupBy({ by: ['categoryId'], _count: { _all: true } }),
    ]);

    return {
      role: user.role,
      scope: 'global',
      totals: { total },
      byStatus: countBy(statusRows, 'status', STATUSES),
      byPriority: countBy(priorityRows, 'priority', PRIORITIES),
      byCategory: categories.map((category) => ({
        categoryId: category.id,
        name: category.name,
        count: categoryRows.find((row) => row.categoryId === category.id)?._count._all ?? 0,
      })),
    };
  }

  throw new HttpError(403, 'Rol no reconocido para consultar métricas');
}

module.exports = {
  create,
  list,
  getById,
  assign,
  selfAssign,
  updateStatus,
  addComment,
  getHistory,
  stats,
  PRIORITIES,
  STATUSES,
};
