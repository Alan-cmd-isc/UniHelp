const authService = require('../services/auth.service');

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const user = await authService.register(req.body || {}, req.user);
    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      user,
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const result = await authService.login(req.body || {});
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

// GET /api/auth/me
async function me(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, me };
