const express = require('express');
const { listActive } = require('../controllers/category.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authMiddleware, listActive);

module.exports = router;
