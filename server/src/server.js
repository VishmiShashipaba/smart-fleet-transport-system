import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      logger.info(`Server running on http://localhost:${PORT}`);
    });

    server.on('error', (err) => {
      logger.error(
        err.code === 'EADDRINUSE'
          ? `Port ${PORT} is already in use. Please change PORT in server/.env`
          : err.message
      );
      process.exit(1);
    });

    const shutdown = async () => {
      logger.info('Shutting down server...');
      server.close();
      await mongoose.connection.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    logger.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
