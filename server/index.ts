import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import promoRoutes from './routes/promos';
import subscriptionRoutes from './routes/subscriptions';
import metricsRoutes from './routes/metrics';

const app = express();
const PORT = process.env.PORT || 3001;

export const db = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json());

app.use('/api/promos', promoRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/metrics', metricsRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`SubFlow server running on port ${PORT}`));
