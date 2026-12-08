export const ROLE_LABELS = {
  ALUMNO: 'Alumno',
  DOCENTE: 'Docente',
  SOPORTE: 'Personal de soporte',
  COORDINADOR: 'Coordinador',
  ADMINISTRADOR: 'Administrador',
};

export const STATUS_LABELS = {
  PENDIENTE: 'Pendiente',
  ASIGNADA: 'Asignada',
  EN_PROCESO: 'En proceso',
  RESUELTA: 'Resuelta',
  CANCELADA: 'Cancelada',
};

export const PRIORITY_LABELS = {
  BAJA: 'Baja',
  MEDIA: 'Media',
  ALTA: 'Alta',
  CRITICA: 'Crítica',
};

export const STATUSES = ['PENDIENTE', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CANCELADA'];
export const PRIORITIES = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];

export const CLOSED_STATUSES = ['RESUELTA', 'CANCELADA'];

// Transiciones que puede ofrecer la UI (el backend valida y aplica RBAC)
export const TRANSITIONS = {
  PENDIENTE: ['CANCELADA'],
  ASIGNADA: ['EN_PROCESO', 'CANCELADA'],
  EN_PROCESO: ['RESUELTA', 'CANCELADA'],
  RESUELTA: [],
  CANCELADA: [],
};

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
