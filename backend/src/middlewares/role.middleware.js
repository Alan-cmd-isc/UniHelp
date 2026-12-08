// Autorización por rol según matriz_actores.md
// Uso: router.get('/ruta', authMiddleware, roleMiddleware('ADMINISTRADOR'), controlador)
function roleMiddleware(...allowedRoles) {
  const rolesPermitidos = allowedRoles.flat();

  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    if (!rolesPermitidos.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Acceso denegado: su rol no tiene permisos para esta acción',
        rolesPermitidos,
      });
    }

    return next();
  };
}

module.exports = roleMiddleware;
