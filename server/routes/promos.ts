import { Router, Request, Response } from 'express';
import { db } from '../index';

const router = Router();

// Validate a promo code against a specific plan
router.post('/validate', async (req: Request, res: Response) => {
  const { promoCode, planId, userId } = req.body;

  if (!promoCode || !planId || !userId) {
    return res.status(400).json({ error: 'promoCode, planId, and userId are required' });
  }

  try {
    // Fetch promo from DB
    const promoResult = await db.query(
      `SELECT * FROM promos WHERE code = $1 AND is_active = true`,
      [promoCode]
    );

    if (promoResult.rows.length === 0) {
      return res.status(404).json({ valid: false, reason: 'Promo code not found or inactive' });
    }

    const promo = promoResult.rows[0];

    // Check plan eligibility — plan-based validation
    if (promo.eligible_plans && !promo.eligible_plans.includes(planId)) {
      return res.status(403).json({
        valid: false,
        reason: `Promo code "${promoCode}" is not valid for plan "${planId}"`,
      });
    }

    // Check expiry
    if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      return res.status(403).json({ valid: false, reason: 'Promo code has expired' });
    }

    // Check usage limit
    if (promo.max_uses && promo.use_count >= promo.max_uses) {
      return res.status(403).json({ valid: false, reason: 'Promo code usage limit reached' });
    }

    // Log usage
    await db.query(
      `INSERT INTO promo_usage (promo_id, user_id, used_at) VALUES ($1, $2, NOW())`,
      [promo.id, userId]
    );

    await db.query(
      `UPDATE promos SET use_count = use_count + 1 WHERE id = $1`,
      [promo.id]
    );

    return res.json({
      valid: true,
      discount: promo.discount_percent,
      description: promo.description,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all active promos for a plan
router.get('/plan/:planId', async (req: Request, res: Response) => {
  const { planId } = req.params;
  try {
    const result = await db.query(
      `SELECT code, description, discount_percent, expires_at
       FROM promos
       WHERE is_active = true AND (eligible_plans IS NULL OR $1 = ANY(eligible_plans))`,
      [planId]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
