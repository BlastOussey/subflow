import { Router, Request, Response } from 'express';
import { db } from '../index';

const router = Router();

// Create a new subscription
router.post('/', async (req: Request, res: Response) => {
  const { userId, planId, promoCode } = req.body;

  if (!userId || !planId) {
    return res.status(400).json({ error: 'userId and planId are required' });
  }

  try {
    const planResult = await db.query(
      `SELECT * FROM plans WHERE id = $1`,
      [planId]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({ error: 'Plan not found' });
    }

    const plan = planResult.rows[0];
    let finalPrice = plan.price;

    // Apply discount if promo provided
    if (promoCode) {
      const promoResult = await db.query(
        `SELECT discount_percent FROM promos
         WHERE code = $1 AND is_active = true
         AND (eligible_plans IS NULL OR $2 = ANY(eligible_plans))`,
        [promoCode, planId]
      );

      if (promoResult.rows.length > 0) {
        const discount = promoResult.rows[0].discount_percent;
        finalPrice = plan.price * (1 - discount / 100);
      }
    }

    // Create subscription
    const subResult = await db.query(
      `INSERT INTO subscriptions (user_id, plan_id, price_paid, promo_code, status, created_at)
       VALUES ($1, $2, $3, $4, 'active', NOW())
       RETURNING *`,
      [userId, planId, finalPrice, promoCode || null]
    );

    // Track conversion event
    await db.query(
      `INSERT INTO conversion_events (user_id, plan_id, variant, converted_at)
       VALUES ($1, $2, $3, NOW())`,
      [userId, planId, req.headers['x-ab-variant'] || 'control']
    );

    return res.status(201).json(subResult.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get subscription by user
router.get('/user/:userId', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const result = await db.query(
      `SELECT s.*, p.name as plan_name, p.price as plan_price
       FROM subscriptions s
       JOIN plans p ON s.plan_id = p.id
       WHERE s.user_id = $1 AND s.status = 'active'
       ORDER BY s.created_at DESC LIMIT 1`,
      [userId]
    );
    return res.json(result.rows[0] || null);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
