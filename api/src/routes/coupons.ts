import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/database.js';
import { authenticateToken, AuthRequest, requireTier } from '../middleware/auth.js';

export const couponsRouter = Router();

// Validate coupon code (public)
couponsRouter.post('/validate', async (req: Request, res: Response) => {
  try {
    const { code, planId } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Coupon code required' });
    }

    const result = await query(
      `SELECT * FROM coupons
       WHERE UPPER(code) = UPPER($1)
       AND is_active = true
       AND (valid_from IS NULL OR valid_from <= NOW())
       AND (valid_until IS NULL OR valid_until > NOW())
       AND (max_redemptions IS NULL OR current_redemptions < max_redemptions)`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invalid or expired coupon code' });
    }

    const coupon = result.rows[0];

    // Check if coupon is valid for the selected plan
    if (planId && coupon.valid_for_products && coupon.valid_for_products.length > 0) {
      const validProducts = coupon.valid_for_products;
      if (!validProducts.includes(planId) && !validProducts.includes(planId + '_yearly')) {
        return res.status(400).json({ error: 'Coupon not valid for this plan' });
      }
    }

    // Calculate discount
    let discountDisplay: string;
    let discountAmount: number | null = null;

    if (coupon.discount_type === 'percentage') {
      discountDisplay = `${coupon.discount_value}% off`;
    } else {
      discountAmount = coupon.discount_value / 100; // Convert cents to dollars
      discountDisplay = `$${discountAmount.toFixed(2)} off`;
    }

    res.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      discountDisplay,
      validUntil: coupon.valid_until,
      stripeCouponId: coupon.stripe_coupon_id,
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});

// Record coupon redemption (internal use after successful checkout)
couponsRouter.post('/redeem', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { code, subscriptionId, discountApplied } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Coupon code required' });
    }

    // Find coupon
    const couponResult = await query(
      'SELECT id FROM coupons WHERE UPPER(code) = UPPER($1) AND is_active = true',
      [code]
    );

    if (couponResult.rows.length === 0) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    const couponId = couponResult.rows[0].id;

    // Record redemption
    await query(
      `INSERT INTO coupon_redemptions (coupon_id, user_id, subscription_id, discount_applied)
       VALUES ($1, $2, $3, $4)`,
      [couponId, req.user!.id, subscriptionId, discountApplied]
    );

    // Increment redemption count
    await query(
      'UPDATE coupons SET current_redemptions = current_redemptions + 1 WHERE id = $1',
      [couponId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Redeem coupon error:', error);
    res.status(500).json({ error: 'Failed to record coupon redemption' });
  }
});

// Admin routes for coupon management (premium/family users only for now)
// In production, you'd want proper admin roles

// List all coupons (admin)
couponsRouter.get('/', authenticateToken, requireTier('family'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT c.*, COUNT(cr.id) as redemption_count
       FROM coupons c
       LEFT JOIN coupon_redemptions cr ON c.id = cr.coupon_id
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('List coupons error:', error);
    res.status(500).json({ error: 'Failed to list coupons' });
  }
});

// Create coupon (admin)
couponsRouter.post('/', authenticateToken, requireTier('family'), async (req: AuthRequest, res: Response) => {
  try {
    const couponSchema = z.object({
      code: z.string().min(3).max(20),
      description: z.string().optional(),
      discountType: z.enum(['percentage', 'fixed']),
      discountValue: z.number().positive(),
      validForProducts: z.array(z.string()).optional(),
      maxRedemptions: z.number().positive().optional(),
      validFrom: z.string().datetime().optional(),
      validUntil: z.string().datetime().optional(),
    });

    const data = couponSchema.parse(req.body);

    // Check if code already exists
    const existing = await query(
      'SELECT id FROM coupons WHERE UPPER(code) = UPPER($1)',
      [data.code]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Coupon code already exists' });
    }

    const result = await query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, valid_for_products, max_redemptions, valid_from, valid_until, created_by)
       VALUES (UPPER($1), $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.code,
        data.description,
        data.discountType,
        data.discountValue,
        data.validForProducts || null,
        data.maxRedemptions || null,
        data.validFrom || null,
        data.validUntil || null,
        req.user!.id,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Create coupon error:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

// Update coupon (admin)
couponsRouter.patch('/:id', authenticateToken, requireTier('family'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const updateSchema = z.object({
      description: z.string().optional(),
      maxRedemptions: z.number().positive().optional(),
      validUntil: z.string().datetime().optional(),
      isActive: z.boolean().optional(),
    });

    const data = updateSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    if (data.maxRedemptions !== undefined) {
      updates.push(`max_redemptions = $${paramIndex++}`);
      values.push(data.maxRedemptions);
    }
    if (data.validUntil !== undefined) {
      updates.push(`valid_until = $${paramIndex++}`);
      values.push(data.validUntil);
    }
    if (data.isActive !== undefined) {
      updates.push(`is_active = $${paramIndex++}`);
      values.push(data.isActive);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(id);

    const result = await query(
      `UPDATE coupons SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Update coupon error:', error);
    res.status(500).json({ error: 'Failed to update coupon' });
  }
});

// Delete coupon (admin)
couponsRouter.delete('/:id', authenticateToken, requireTier('family'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM coupons WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
});
