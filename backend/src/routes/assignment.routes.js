const express = require('express');
const { myIncidences } = require('../controllers/assignment.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const router = express.Router();

router.get(
  '/my-incidences',
  authMiddleware,
  roleMiddleware('SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'),
  myIncidences,
);

module.exports = router;
