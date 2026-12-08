const express = require('express');
const { create, list, detail, assign, updateStatus } = require('../controllers/incidence.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', create);
router.get('/', list);
router.get('/:id', detail);

// Asignación/reasignación de técnico: solo Coordinador y Administrador
router.patch('/:id/assign', roleMiddleware('COORDINADOR', 'ADMINISTRADOR'), assign);

// Cambio de estado: permisos finos dentro del servicio según matriz_actores.md
router.patch('/:id/status', updateStatus);

module.exports = router;
