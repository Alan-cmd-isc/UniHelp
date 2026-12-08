const incidenceService = require('../services/incidence.service');

// POST /api/incidences
async function create(req, res, next) {
  try {
    const incidence = await incidenceService.create(req.user, req.body || {});
    return res.status(201).json({
      message: 'Incidencia registrada correctamente',
      incidence,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/incidences
async function list(req, res, next) {
  try {
    const incidences = await incidenceService.list(req.user, req.query || {});
    return res.status(200).json({ total: incidences.length, incidences });
  } catch (error) {
    return next(error);
  }
}

// GET /api/incidences/:id
async function detail(req, res, next) {
  try {
    const incidence = await incidenceService.getById(req.user, req.params.id);
    return res.status(200).json({ incidence });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/incidences/:id/assign
async function assign(req, res, next) {
  try {
    const incidence = await incidenceService.assign(req.user, req.params.id, req.body || {});
    return res.status(200).json({
      message: 'Incidencia asignada correctamente',
      incidence,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/incidences/:id/self-assign
async function selfAssign(req, res, next) {
  try {
    const incidence = await incidenceService.selfAssign(req.user, req.params.id);
    return res.status(200).json({
      message: 'Incidencia autoasignada correctamente',
      incidence,
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/incidences/:id/comments
async function addComment(req, res, next) {
  try {
    const entry = await incidenceService.addComment(req.user, req.params.id, req.body || {});
    return res.status(201).json({
      message: 'Comentario registrado correctamente',
      entry,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/incidences/:id/history
async function history(req, res, next) {
  try {
    const entries = await incidenceService.getHistory(req.user, req.params.id);
    return res.status(200).json({ total: entries.length, histories: entries });
  } catch (error) {
    return next(error);
  }
}

// GET /api/incidences/stats
async function stats(req, res, next) {
  try {
    const metrics = await incidenceService.stats(req.user);
    return res.status(200).json({ metrics });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/incidences/:id/status
async function updateStatus(req, res, next) {
  try {
    const incidence = await incidenceService.updateStatus(req.user, req.params.id, req.body || {});
    return res.status(200).json({
      message: `Estado actualizado a ${incidence.status}`,
      incidence,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, list, detail, assign, selfAssign, updateStatus, addComment, history, stats };
