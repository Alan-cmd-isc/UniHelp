require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const userRoutes = require('./routes/user.routes');
const incidenceRoutes = require('./routes/incidence.routes');
const assignmentRoutes = require('./routes/assignment.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Endpoint de salud
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'UniHelp API' });
});

// Módulos de la API
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/incidences', incidenceRoutes);
app.use('/api/assignments', assignmentRoutes);

// Rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo centralizado de errores
app.use((err, req, res, next) => {
  if (err && err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Cuerpo JSON mal formado
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }

  // Violación de restricción única de Prisma
  if (err && err.code === 'P2002') {
    return res.status(409).json({ error: 'El registro ya existe (valor duplicado)' });
  }

  console.error('[UniHelp API] Error no controlado:', err);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`UniHelp API escuchando en http://localhost:${PORT}`);
});

module.exports = app;
