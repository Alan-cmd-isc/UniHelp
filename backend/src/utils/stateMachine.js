const { HttpError } = require('./httpError');

const STATUSES = ['PENDIENTE', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CANCELADA'];

// Flujo oficial: Pendiente -> Asignada -> En Proceso -> Resuelta (+ cancelación)
const TRANSITIONS = {
  PENDIENTE: ['ASIGNADA', 'CANCELADA'],
  ASIGNADA: ['EN_PROCESO', 'CANCELADA'],
  EN_PROCESO: ['RESUELTA', 'CANCELADA'],
  RESUELTA: [],
  CANCELADA: [],
};

// Roles autorizados por transición (adicional a la propiedad/asignación que valida el servicio)
const TRANSITION_ROLES = {
  'PENDIENTE->ASIGNADA': ['COORDINADOR', 'ADMINISTRADOR'],
  'PENDIENTE->CANCELADA': ['ALUMNO', 'DOCENTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'ASIGNADA->EN_PROCESO': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'ASIGNADA->CANCELADA': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'EN_PROCESO->RESUELTA': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'EN_PROCESO->CANCELADA': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
};

// Estados que exigen comentario de cierre
const COMMENT_REQUIRED_FOR = ['RESUELTA', 'CANCELADA'];

function canTransition(from, to) {
  return Boolean(TRANSITIONS[from] && TRANSITIONS[from].includes(to));
}

function isRoleAllowed(from, to, role) {
  const roles = TRANSITION_ROLES[`${from}->${to}`];
  return Boolean(roles && roles.includes(role));
}

function requiresComment(status) {
  return COMMENT_REQUIRED_FOR.includes(status);
}

// Valida una transición y lanza HttpError con el código correspondiente.
// El ADMINISTRADOR es la única excepción controlada: puede forzar cualquier transición.
function assertStatusChange({ from, to, role, comment }) {
  if (!STATUSES.includes(to)) {
    throw new HttpError(400, `Estado inválido. Valores permitidos: ${STATUSES.join(', ')}`);
  }

  if (from === to) {
    throw new HttpError(400, `La incidencia ya se encuentra en estado ${to}`);
  }

  if (role !== 'ADMINISTRADOR') {
    if (!canTransition(from, to)) {
      throw new HttpError(400, `Transición no permitida: ${from} → ${to}`);
    }

    if (!isRoleAllowed(from, to, role)) {
      throw new HttpError(403, `Su rol no puede realizar la transición ${from} → ${to}`);
    }
  }

  if (requiresComment(to) && !comment) {
    throw new HttpError(400, `Debe registrar un comentario al pasar la incidencia a ${to}`);
  }
}

module.exports = {
  STATUSES,
  TRANSITIONS,
  TRANSITION_ROLES,
  COMMENT_REQUIRED_FOR,
  canTransition,
  isRoleAllowed,
  requiresComment,
  assertStatusChange,
};
