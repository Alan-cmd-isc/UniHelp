const { verifyToken } = require('../utils/jwt');

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

// Exige un JWT válido y deja el payload decodificado en req.user
function authMiddleware(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

// Si viene un token válido lo decodifica, pero no bloquea la petición sin token
function optionalAuth(req, res, next) {
  const token = extractToken(req);

  if (token) {
    try {
      req.user = verifyToken(token);
    } catch (error) {
      req.user = undefined;
    }
  }

  return next();
}

module.exports = { authMiddleware, optionalAuth };
