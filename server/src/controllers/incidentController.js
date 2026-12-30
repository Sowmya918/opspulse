const mongoose = require('mongoose');
const Incident = require('../models/Incident');

const allowed = ['title', 'service', 'severity', 'status', 'rootCause', 'resolutionSteps'];
function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid incident id'); error.status = 400; throw error;
  }
}

async function list(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.severity) filter.severity = req.query.severity;
  if (req.query.q) {
    const q = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ title: { $regex: q, $options: 'i' } }, { service: { $regex: q, $options: 'i' } }];
  }
  res.json({ data: await Incident.find(filter).sort({ createdAt: -1 }) });
}

async function stats(_req, res) {
  const [result = {}] = await Incident.aggregate([{ $group: {
    _id: null, total: { $sum: 1 },
    open: { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
    investigating: { $sum: { $cond: [{ $eq: ['$status', 'Investigating'] }, 1, 0] } },
    resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
    criticalOpen: { $sum: { $cond: [{ $and: [{ $eq: ['$severity', 'P1'] }, { $ne: ['$status', 'Resolved'] }] }, 1, 0] } }
  } }]);
  const { _id, ...counts } = result;
  res.json({ data: { total: 0, open: 0, investigating: 0, resolved: 0, criticalOpen: 0, ...counts } });
}

async function getOne(req, res) {
  validateId(req.params.id);
  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  res.json({ data: incident });
}

async function create(req, res) {
  try {
    const payload = Object.fromEntries(
      Object.entries(req.body || {}).filter(([key]) => allowed.includes(key))
    );
    const incident = await Incident.create(payload);
    res.status(201).json({ data: incident });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
}


async function update(req, res) {
  validateId(req.params.id);
  const updateFields = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const incident = await Incident.findByIdAndUpdate(req.params.id, updateFields, { new: true, runValidators: true });
  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  res.json({ data: incident });
}

async function remove(req, res) {
  validateId(req.params.id);
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  res.json({ message: 'Incident deleted' });
}

module.exports = { list, stats, getOne, create, update, remove };
