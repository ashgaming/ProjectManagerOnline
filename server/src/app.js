const express = require('express');
const cors = require('cors');
const { prisma } = require('./db');
const morgan = require('morgan');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Routes
const authRoutes = require('./routes/authRoutes');
const agencyRoutes = require('./routes/agencyRoutes');
const schemeRoutes = require('./routes/schemeRoutes');
const projectRoutes = require('./routes/projectRoutes');
const fdRoutes = require('./routes/fdRoutes');
const billRoutes = require('./routes/billRoutes');
const prepareDocumentRoutes = require('./routes/prepareDocumentRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/agencies', agencyRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/fds', fdRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/document', prepareDocumentRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = { app, prisma };
