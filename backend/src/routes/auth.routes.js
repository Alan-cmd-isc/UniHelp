const express = require('express');
const { register, login, me } = require('../controllers/auth.controller');
const { authMiddleware, optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

// Registro público: el rol se fuerza a ALUMNO salvo que lo cree un ADMINISTRADOR
router.post('/register', optionalAuth, register);

// Inicio de sesión
router.post('/login', login);

// Perfil del usuario autenticado
router.get('/me', authMiddleware, me);

module.exports = router;
