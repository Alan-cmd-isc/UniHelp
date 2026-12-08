const assignmentService = require('../services/assignment.service');

// GET /api/assignments/my-incidences
async function myIncidences(req, res, next) {
  try {
    const incidences = await assignmentService.myIncidences(req.user, req.query || {});
    return res.status(200).json({ total: incidences.length, incidences });
  } catch (error) {
    return next(error);
  }
}

module.exports = { myIncidences };
