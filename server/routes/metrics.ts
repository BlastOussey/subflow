import { Router, Request, Response } from 'express';
import { db } from '../index';

const router = Router();

// A/B test conversion metrics
router.get('/ab-results', async (req: Request, res: Response) => {
  try {
    const result = await db.query(
      `SELECT
         variant,
         COUNT(*) AS total_views,
         SUM(CASE WHEN converted_at IS NOT NULL THEN 1 ELSE 0 END) AS conversions,
         ROUND(
           SUM(CASE WHEN converted_at IS NOT NULL THEN 1 ELSE 0 END)::numeric
           / COUNT(*)::numeric * 100, 2
         ) AS conversion_rate
       FROM ab_test_events
       GROUP BY variant
       ORDER BY conversion_rate DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Log a page view for A/B test
router.post('/ab-view', async (req: Request, res: Response) => {
  const { userId, variant } = req.body;
  try {
    await db.query(
      `INSERT INTO ab_test_events (user_id, variant, viewed_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id, variant) DO NOTHING`,
      [userId, variant]
    );
    return res.json({ logged: true });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
