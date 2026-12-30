const express = require('express');
const cors = require('cors');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const origins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()) : true;
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/incidents', incidentRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;
