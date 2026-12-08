const express = require('express');
const { listSupport } = require('../controllers/user.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const router = express.Router();

// Solo Coordinador y Administrador pueden consultar técnicos para asignar
router.get('/support', authMiddleware, roleMiddleware('COORDINADOR', 'ADMINISTRADOR'), listSupport);

module.exports = router;
