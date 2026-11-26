import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

const origins = (process.env.CLIENT_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({ origin: origins.length ? origins : true, credentials: true }));
app.use(express.json());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/', (req, res) =>
  res.json({
    name: 'Smart Fleet and Store Transportation API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      trips: '/api/trips',
      todayTripsCount: '/api/trips/today/count',
      todayTripsStats: '/api/trips/stats/today',
      baySchedule: '/api/trips/schedule/bays',
    },
  })
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
