const express = require('express');
const { getDatabaseStatus } = require('../config/db');

const router = express.Router();

/**
 * GET /api/health
 * Reports Express server and MongoDB connection health.
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RideFlow API is running',
    status: 'OK',
    database: getDatabaseStatus(),
    uptime: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
