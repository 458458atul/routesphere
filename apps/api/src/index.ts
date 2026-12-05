import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { authRoutes } from './modules/auth/auth.routes';

dotenv.config();

const app = express();
const port = process.env.API_PORT || 4100;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Database Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://admin:adminpassword@localhost:5435/routesphere',
});

// Health Check
app.get('/health', async (req: Request, res: Response) => {
  try {
    const dbRes = await pool.query('SELECT NOW()');
    res.status(200).json({
      status: 'OK',
      database: 'Connected',
      time: dbRes.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({ status: 'Error', database: 'Disconnected' });
  }
});

// Routes
app.use('/api/auth', authRoutes(pool));

app.listen(port, () => {
  console.log(`🚀 API Server running on port ${port}`);
});