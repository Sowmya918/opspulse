const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  service: { type: String, required: true, trim: true, maxlength: 60 },
  severity: { type: String, enum: ['P1', 'P2', 'P3'], required: true, default: 'P2' },
  status: { type: String, enum: ['Open', 'Investigating', 'Resolved'], required: true, default: 'Open' },
  rootCause: { type: String, default: '', maxlength: 1000 },
  resolutionSteps: { type: String, default: '', maxlength: 2000 }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
module.exports = mongoose.model('Incident', incidentSchema);
