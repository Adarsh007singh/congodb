import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import careerRoutes from './routes/career.routes.js';
import { closeDatabase, verifyDatabase } from './config/db.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
  })
);
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await verifyDatabase();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'degraded', database: 'unreachable' });
  }
});

app.use('/api', careerRoutes);
app.use(notFound);
app.use(errorHandler);

const server = app.listen(port, async () => {
  console.log(`PathWeave API listening on http://localhost:${port}`);

  try {
    await verifyDatabase();
    console.log('CognoDB connection verified');
  } catch (error) {
    console.warn('CognoDB is not reachable yet. The API will keep running.');
  }
});

async function shutdown() {
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
