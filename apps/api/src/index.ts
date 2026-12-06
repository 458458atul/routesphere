import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { authRoutes } from './modules/auth/auth.routes';
import { shipmentRoutes } from './modules/shipments/shipment.routes';
import { fleetRoutes } from './modules/fleet/fleet.routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';

dotenv.config();

const app = express();
const port = process.env.PORT || process.env.API_PORT || 4100;

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://admin:adminpassword@localhost:5435/routesphere',
});

app.get('/health', async (req: Request, res: Response) => {
  try {
    const dbRes = await pool.query('SELECT NOW()');
    res.status(200).json({ status: 'OK', database: 'Connected', time: dbRes.rows[0].now });
  } catch (error) {
    res.status(500).json({ status: 'Error', database: 'Disconnected' });
  }
});

// Swagger UI Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes(pool));
app.use('/api/shipments', shipmentRoutes(pool));
app.use('/api/fleet', fleetRoutes(pool));

app.listen(port, () => {
  console.log(`🚀 API Server running on port ${port}`);
});