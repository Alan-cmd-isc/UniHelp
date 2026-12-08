const jwt = require('jsonwebtoken');

const DEFAULT_EXPIRES_IN = '8h';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no está definido en el archivo .env');
  }
  return secret;
}

function getExpiresIn() {
  return process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;
}

// Firma el token con los datos mínimos del usuario: { id, email, role }
function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: getExpiresIn() });
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signToken, verifyToken, getExpiresIn };
