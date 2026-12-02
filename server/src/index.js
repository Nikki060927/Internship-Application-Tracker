import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interntrack';

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));

app.get('/', (_req, res) => {
  res.redirect('/api/health');
});

app.get('/api', (_req, res) => {
  res.json({
    service: 'InternTrack Backend API',
    status: 'running',
    database: mongoose.connection.name,
    mongoState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    compassUri: 'mongodb://localhost:27017/interntrack',
    healthUrl: 'http://localhost:5000/api/health',
    endpoints: {
      health: 'GET /api/health',
      login: 'POST /api/auth/login',
      register: 'POST /api/auth/register',
      applications: 'GET/POST /api/applications',
      documents: 'GET/POST /api/documents',
      reminders: 'GET/POST /api/reminders',
      notifications: 'GET /api/notifications',
      mockInterviews: 'GET/POST /api/mock-interviews',
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.name,
    mongoState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uri: MONGODB_URI,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', studentRoutes);

async function start() {
  await connectDatabase(MONGODB_URI);
  await seedDatabaseIfEmpty();
  app.listen(PORT, () => {
    console.log(`InternTrack API listening on http://localhost:${PORT}/api`);
  });
}

start().catch((err) => {
  console.error('Failed to start InternTrack backend:', err);
  process.exit(1);
});

