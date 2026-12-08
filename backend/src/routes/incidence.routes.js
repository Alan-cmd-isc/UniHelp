const express = require('express');
const { create, list, detail, assign, selfAssign, updateStatus, addComment, history, stats } = require('../controllers/incidence.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', create);
router.get('/', list);

// Importante: /stats debe declararse antes de /:id para no colisionar con la ruta de detalle
router.get('/stats', stats);

router.get('/:id', detail);

// Seguimiento: historial de solo lectura y comentarios operativos (no modifican el estado)
router.get('/:id/history', history);
router.post('/:id/comments', addComment);

// Asignación/reasignación de técnico: solo Coordinador y Administrador
router.patch('/:id/assign', roleMiddleware('COORDINADOR', 'ADMINISTRADOR'), assign);

// Autoasignación: solo Personal de soporte puede tomar incidencias pendientes
router.patch('/:id/self-assign', roleMiddleware('SOPORTE'), selfAssign);

// Cambio de estado: permisos finos dentro del servicio según matriz_actores.md
router.patch('/:id/status', updateStatus);

module.exports = router;
