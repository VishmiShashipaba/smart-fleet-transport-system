import mongoose from 'mongoose';

const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export const getHealth = (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
};
