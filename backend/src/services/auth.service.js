const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { signToken } = require('../utils/jwt');

const ROLES_VALIDOS = ['ALUMNO', 'DOCENTE', 'SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'];
const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Campos que se devuelven al cliente (nunca el password)
const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  area: true,
  active: true,
  createdAt: true,
  updatedAt: true,
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function toPublicUser(user) {
  if (!user) return user;
  const { password, ...publicUser } = user;
  return publicUser;
}

async function register({ name, email, password, role, area }, requester) {
  const errors = [];

  if (!name || !String(name).trim()) errors.push('El nombre es obligatorio');
  if (!email || !String(email).trim()) {
    errors.push('El correo es obligatorio');
  } else if (!EMAIL_REGEX.test(String(email).trim())) {
    errors.push('El correo no tiene un formato válido');
  }
  if (!password) {
    errors.push('La contraseña es obligatoria');
  } else if (String(password).length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres');
  }

  if (errors.length > 0) {
    throw new HttpError(400, errors.join('. '));
  }

  const correo = String(email).trim().toLowerCase();
  const roleSolicitado = role ? String(role).trim().toUpperCase() : null;

  if (roleSolicitado && !ROLES_VALIDOS.includes(roleSolicitado)) {
    throw new HttpError(400, `Rol inválido. Valores permitidos: ${ROLES_VALIDOS.join(', ')}`);
  }

  // Solo un ADMINISTRADOR autenticado puede asignar un rol distinto de ALUMNO
  const esAdmin = requester && requester.role === 'ADMINISTRADOR';
  const rolFinal = esAdmin ? roleSolicitado || 'ALUMNO' : 'ALUMNO';

  const areaFinal = area && String(area).trim() ? String(area).trim() : null;
  if (rolFinal === 'COORDINADOR' && !areaFinal) {
    throw new HttpError(400, 'El área es obligatoria para el rol COORDINADOR');
  }

  const existente = await prisma.user.findUnique({ where: { email: correo } });
  if (existente) {
    throw new HttpError(409, 'El correo ya está registrado');
  }

  const passwordHash = await bcrypt.hash(String(password), SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: String(name).trim(),
      email: correo,
      password: passwordHash,
      role: rolFinal,
      area: areaFinal,
      active: true,
    },
    select: PUBLIC_USER_SELECT,
  });

  return user;
}

async function login({ email, password }) {
  if (!email || !String(email).trim() || !password) {
    throw new HttpError(400, 'El correo y la contraseña son obligatorios');
  }

  const user = await prisma.user.findUnique({
    where: { email: String(email).trim().toLowerCase() },
  });

  if (!user) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  const passwordValido = await bcrypt.compare(String(password), user.password);
  if (!passwordValido) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  if (!user.active) {
    throw new HttpError(403, 'El usuario está inactivo. Contacte al administrador');
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });

  return { token, user: toPublicUser(user) };
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: Number(userId) },
    select: PUBLIC_USER_SELECT,
  });

  if (!user) {
    throw new HttpError(404, 'Usuario no encontrado');
  }

  if (!user.active) {
    throw new HttpError(403, 'El usuario está inactivo');
  }

  return user;
}

module.exports = { register, login, getProfile, HttpError, ROLES_VALIDOS };
