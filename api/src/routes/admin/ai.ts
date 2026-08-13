/**
 * Admin AI governance: which providers and models exist, which feature routes
 * to which model, what everything costs, and who is spending it.
 *
 * Provider API keys stay in the environment — this surface controls routing and
 * limits, never credentials.
 */
import { Router, Response } from 'express';
import { z } from 'zod';
import { query } from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { requireAdmin, requireSupport, auditAs } from '../../middleware/adminAuth.js';
import { asyncHandler, badRequest, notFound } from '../../lib/apiError.js';
import { maskEmail, maskName } from '../../lib/pii.js';

export const adminAiRouter = Router();

const PROVIDER_ENV_KEYS: Record<string, string[]> = {
  gemini: ['GEMINI_API_KEY', 'API_KEY'],
  openai: ['OPENAI_API_KEY'],
  azure_openai: ['AZURE_FOUNDRY_API_KEY', 'AZURE_OPENAI_API_KEY'],
  claude: ['CLAUDE_API_KEY'],
};

/** Credentials present in the environment — never the values themselves. */
function providerCredentialStatus(): Record<string, boolean> {
  return Object.fromEntries(
    Object.entries(PROVIDER_ENV_KEYS).map(([provider, keys]) => [
      provider,
      keys.some((key) => Boolean(process.env[key])),
    ]),
  );
}

const dateRangeSchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

/** Default to the trailing 30 days when no range is supplied. */
function resolveRange(input: z.infer<typeof dateRangeSchema>) {
  const to = input.to ? new Date(input.to) : new Date();
  const from = input.from ? new Date(input.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  return { from, to };
}

// ---------------------------------------------------------------------------
// Configuration overview
// ---------------------------------------------------------------------------
adminAiRouter.get(
  '/config',
  requireSupport,
  asyncHandler(async (_req: AuthRequest, res: Response) => {
    const [providers, models, routing, settings] = await Promise.all([
      query(
        `SELECT id, name, display_name, enabled, default_model, notes, updated_at
           FROM ai_providers ORDER BY name`,
      ),
      query(
        `SELECT id, provider_name, model_name, display_name, cost_tier, max_context_tokens,
                max_output_tokens, input_cost_per_1k, output_cost_per_1k, enabled, capabilities, notes
           FROM ai_models ORDER BY provider_name, model_name`,
      ),
      query(
        `SELECT id, feature, primary_provider, primary_model, fallback_providers, max_tokens,
                temperature, cost_tier, enabled, updated_at
           FROM ai_routing_policies ORDER BY feature`,
      ),
      query(`SELECT key, value, description, updated_at FROM system_settings ORDER BY key`),
    ]);

    res.json({
      providers: providers.rows,
      models: models.rows,
      routingPolicies: routing.rows,
      systemSettings: settings.rows,
      credentialsConfigured: providerCredentialStatus(),
    });
  }),
);

// ---------------------------------------------------------------------------
// Providers
// ---------------------------------------------------------------------------
adminAiRouter.patch(
  '/providers/:name',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = z
      .object({
        enabled: z.boolean().optional(),
        defaultModel: z.string().trim().max(100).nullable().optional(),
        displayName: z.string().trim().max(100).optional(),
        notes: z.string().max(1000).nullable().optional(),
      })
      .parse(req.body);

    const sets: string[] = [];
    const values: unknown[] = [req.params.name];
    const assign = (column: string, value: unknown) => {
      values.push(value);
      sets.push(`${column} = $${values.length}`);
    };

    if (data.enabled !== undefined) assign('enabled', data.enabled);
    if (data.defaultModel !== undefined) assign('default_model', data.defaultModel);
    if (data.displayName !== undefined) assign('display_name', data.displayName);
    if (data.notes !== undefined) assign('notes', data.notes);
    if (sets.length === 0) throw badRequest('No updates provided');

    assign('updated_by', req.user!.id);
    sets.push('updated_at = NOW()');

    const result = await query(
      `UPDATE ai_providers SET ${sets.join(', ')} WHERE name = $1 RETURNING *`,
      values,
    );
    if (result.rows.length === 0) throw notFound('Provider not found');

    await auditAs(req)({
      action: 'ai.provider_updated',
      targetType: 'ai_provider',
      targetId: req.params.name,
      metadata: { changes: data },
    });

    res.json({ provider: result.rows[0] });
  }),
);

// ---------------------------------------------------------------------------
// Models
// ---------------------------------------------------------------------------
const modelSchema = z.object({
  providerName: z.string().trim().min(1).max(50),
  modelName: z.string().trim().min(1).max(100),
  displayName: z.string().trim().max(150).optional(),
  costTier: z.enum(['BASIC', 'PREMIUM']).optional().default('BASIC'),
  maxContextTokens: z.coerce.number().int().positive().nullable().optional(),
  maxOutputTokens: z.coerce.number().int().positive().nullable().optional(),
  inputCostPer1k: z.coerce.number().nonnegative().nullable().optional(),
  outputCostPer1k: z.coerce.number().nonnegative().nullable().optional(),
  enabled: z.boolean().optional().default(true),
  capabilities: z.record(z.any()).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

/** Upsert on (provider, model) so re-adding a known model edits it in place. */
adminAiRouter.post(
  '/models',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = modelSchema.parse(req.body);

    const provider = await query('SELECT name FROM ai_providers WHERE name = $1', [data.providerName]);
    if (provider.rows.length === 0) {
      throw badRequest(`Unknown provider "${data.providerName}". Add the provider first.`);
    }

    const result = await query(
      `INSERT INTO ai_models
         (provider_name, model_name, display_name, cost_tier, max_context_tokens, max_output_tokens,
          input_cost_per_1k, output_cost_per_1k, enabled, capabilities, notes, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (provider_name, model_name) DO UPDATE SET
         display_name = EXCLUDED.display_name,
         cost_tier = EXCLUDED.cost_tier,
         max_context_tokens = EXCLUDED.max_context_tokens,
         max_output_tokens = EXCLUDED.max_output_tokens,
         input_cost_per_1k = EXCLUDED.input_cost_per_1k,
         output_cost_per_1k = EXCLUDED.output_cost_per_1k,
         enabled = EXCLUDED.enabled,
         capabilities = EXCLUDED.capabilities,
         notes = EXCLUDED.notes,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        data.providerName,
        data.modelName,
        data.displayName ?? null,
        data.costTier,
        data.maxContextTokens ?? null,
        data.maxOutputTokens ?? null,
        data.inputCostPer1k ?? null,
        data.outputCostPer1k ?? null,
        data.enabled,
        data.capabilities ? JSON.stringify(data.capabilities) : null,
        data.notes ?? null,
        req.user!.id,
      ],
    );

    await auditAs(req)({
      action: 'ai.model_saved',
      targetType: 'ai_model',
      targetId: `${data.providerName}:${data.modelName}`,
      metadata: { costTier: data.costTier, enabled: data.enabled },
    });

    res.status(201).json({ model: result.rows[0] });
  }),
);

adminAiRouter.patch(
  '/models/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = modelSchema.partial().parse(req.body);

    const sets: string[] = [];
    const values: unknown[] = [req.params.id];
    const assign = (column: string, value: unknown) => {
      values.push(value);
      sets.push(`${column} = $${values.length}`);
    };

    if (data.displayName !== undefined) assign('display_name', data.displayName);
    if (data.costTier !== undefined) assign('cost_tier', data.costTier);
    if (data.maxContextTokens !== undefined) assign('max_context_tokens', data.maxContextTokens);
    if (data.maxOutputTokens !== undefined) assign('max_output_tokens', data.maxOutputTokens);
    if (data.inputCostPer1k !== undefined) assign('input_cost_per_1k', data.inputCostPer1k);
    if (data.outputCostPer1k !== undefined) assign('output_cost_per_1k', data.outputCostPer1k);
    if (data.enabled !== undefined) assign('enabled', data.enabled);
    if (data.notes !== undefined) assign('notes', data.notes);
    if (data.capabilities !== undefined) {
      assign('capabilities', data.capabilities ? JSON.stringify(data.capabilities) : null);
    }
    if (sets.length === 0) throw badRequest('No updates provided');

    assign('updated_by', req.user!.id);
    sets.push('updated_at = NOW()');

    const result = await query(
      `UPDATE ai_models SET ${sets.join(', ')} WHERE id = $1 RETURNING *`,
      values,
    );
    if (result.rows.length === 0) throw notFound('Model not found');

    await auditAs(req)({
      action: 'ai.model_updated',
      targetType: 'ai_model',
      targetId: req.params.id,
      metadata: { changes: data },
    });

    res.json({ model: result.rows[0] });
  }),
);

adminAiRouter.delete(
  '/models/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const model = await query('SELECT provider_name, model_name FROM ai_models WHERE id = $1', [
      req.params.id,
    ]);
    if (model.rows.length === 0) throw notFound('Model not found');

    // Refuse to remove a model a live routing policy still points at.
    const inUse = await query(
      `SELECT feature FROM ai_routing_policies
        WHERE primary_provider = $1 AND primary_model = $2 AND enabled = true`,
      [model.rows[0].provider_name, model.rows[0].model_name],
    );
    if (inUse.rows.length > 0) {
      throw badRequest(
        `Model is still routed for: ${inUse.rows.map((r) => r.feature).join(', ')}. Repoint those features first.`,
      );
    }

    await query('DELETE FROM ai_models WHERE id = $1', [req.params.id]);

    await auditAs(req)({
      action: 'ai.model_deleted',
      targetType: 'ai_model',
      targetId: `${model.rows[0].provider_name}:${model.rows[0].model_name}`,
    });

    res.json({ success: true });
  }),
);

// ---------------------------------------------------------------------------
// Routing policies
// ---------------------------------------------------------------------------
const routingSchema = z.object({
  primaryProvider: z.string().trim().min(1).max(50),
  primaryModel: z.string().trim().min(1).max(100),
  fallbackProviders: z.array(z.string().trim().max(50)).max(5).optional(),
  maxTokens: z.coerce.number().int().min(1).max(200_000).nullable().optional(),
  temperature: z.coerce.number().min(0).max(2).nullable().optional(),
  costTier: z.enum(['BASIC', 'PREMIUM']).optional().default('BASIC'),
  enabled: z.boolean().optional().default(true),
});

const ROUTABLE_FEATURES = ['chat', 'strategic_plan', 'parent_brief', 'vision'];

adminAiRouter.put(
  '/routing/:feature',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { feature } = req.params;
    if (!ROUTABLE_FEATURES.includes(feature)) {
      throw badRequest(`Unknown feature. Routable features: ${ROUTABLE_FEATURES.join(', ')}`);
    }

    const data = routingSchema.parse(req.body);

    // Routing to a model that isn't registered and enabled would fail at call
    // time, in a user's request. Catch it here instead.
    const model = await query(
      `SELECT m.id FROM ai_models m
         JOIN ai_providers p ON p.name = m.provider_name
        WHERE m.provider_name = $1 AND m.model_name = $2 AND m.enabled = true AND p.enabled = true`,
      [data.primaryProvider, data.primaryModel],
    );
    if (model.rows.length === 0) {
      throw badRequest(
        `${data.primaryProvider}:${data.primaryModel} is not a registered, enabled model on an enabled provider.`,
      );
    }

    const result = await query(
      `INSERT INTO ai_routing_policies
         (feature, primary_provider, primary_model, fallback_providers, max_tokens, temperature,
          cost_tier, enabled, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (feature) DO UPDATE SET
         primary_provider = EXCLUDED.primary_provider,
         primary_model = EXCLUDED.primary_model,
         fallback_providers = EXCLUDED.fallback_providers,
         max_tokens = EXCLUDED.max_tokens,
         temperature = EXCLUDED.temperature,
         cost_tier = EXCLUDED.cost_tier,
         enabled = EXCLUDED.enabled,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        feature,
        data.primaryProvider,
        data.primaryModel,
        data.fallbackProviders ?? null,
        data.maxTokens ?? null,
        data.temperature ?? null,
        data.costTier,
        data.enabled,
        req.user!.id,
      ],
    );

    await auditAs(req)({
      action: 'ai.routing_updated',
      targetType: 'ai_routing_policy',
      targetId: feature,
      metadata: { provider: data.primaryProvider, model: data.primaryModel, enabled: data.enabled },
    });

    res.json({ policy: result.rows[0] });
  }),
);

// ---------------------------------------------------------------------------
// Usage analytics
// ---------------------------------------------------------------------------

/** Overall usage: totals, daily series, and a breakdown by model and feature. */
adminAiRouter.get(
  '/usage',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { from, to } = resolveRange(dateRangeSchema.parse(req.query));

    const [totals, daily, byModel, byFeature] = await Promise.all([
      query(
        `SELECT COUNT(*)::int AS requests,
                COUNT(DISTINCT user_id)::int AS active_users,
                COALESCE(SUM(tokens_input), 0)::bigint AS tokens_input,
                COALESCE(SUM(tokens_output), 0)::bigint AS tokens_output,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate,
                COUNT(*) FILTER (WHERE cost_estimate IS NULL)::int AS unpriced_requests
           FROM ai_usage WHERE created_at BETWEEN $1 AND $2`,
        [from, to],
      ),
      query(
        `SELECT DATE_TRUNC('day', created_at) AS day,
                COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE created_at BETWEEN $1 AND $2
          GROUP BY 1 ORDER BY 1`,
        [from, to],
      ),
      query(
        `SELECT model,
                SPLIT_PART(model, ':', 1) AS provider,
                COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input), 0)::bigint AS tokens_input,
                COALESCE(SUM(tokens_output), 0)::bigint AS tokens_output,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE created_at BETWEEN $1 AND $2
          GROUP BY 1, 2 ORDER BY cost_estimate DESC NULLS LAST`,
        [from, to],
      ),
      query(
        `SELECT request_type AS feature,
                COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE created_at BETWEEN $1 AND $2
          GROUP BY 1 ORDER BY requests DESC`,
        [from, to],
      ),
    ]);

    res.json({
      range: { from, to },
      totals: totals.rows[0],
      daily: daily.rows,
      byModel: byModel.rows,
      byFeature: byFeature.rows,
    });
  }),
);

/** Per-user consumption, heaviest first. Identifiers masked as everywhere else. */
adminAiRouter.get(
  '/usage/users',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const params = dateRangeSchema
      .extend({
        limit: z.coerce.number().int().min(1).max(200).optional().default(25),
        offset: z.coerce.number().int().min(0).optional().default(0),
        sort: z.enum(['cost', 'tokens', 'requests']).optional().default('cost'),
      })
      .parse(req.query);
    const { from, to } = resolveRange(params);

    const orderBy = {
      cost: 'cost_estimate DESC NULLS LAST',
      tokens: 'tokens DESC',
      requests: 'requests DESC',
    }[params.sort];

    const rows = await query(
      `SELECT u.id, u.email, u.name, u.account_type,
              COALESCE(s.tier::text, 'free') AS subscription_tier,
              COUNT(a.id)::int AS requests,
              COALESCE(SUM(a.tokens_input + a.tokens_output), 0)::bigint AS tokens,
              COALESCE(SUM(a.cost_estimate), 0)::numeric AS cost_estimate,
              MAX(a.created_at) AS last_request_at,
              q.daily_request_limit, q.monthly_token_limit, q.monthly_cost_limit_usd, q.ai_disabled
         FROM ai_usage a
         JOIN users u ON u.id = a.user_id
         LEFT JOIN subscriptions s ON s.user_id = u.id AND s.status = 'active'
         LEFT JOIN ai_user_quotas q ON q.user_id = u.id
        WHERE a.created_at BETWEEN $1 AND $2
        GROUP BY u.id, u.email, u.name, u.account_type, s.tier,
                 q.daily_request_limit, q.monthly_token_limit, q.monthly_cost_limit_usd, q.ai_disabled
        ORDER BY ${orderBy}
        LIMIT $3 OFFSET $4`,
      [from, to, params.limit, params.offset],
    );

    res.json({
      range: { from, to },
      users: rows.rows.map((row) => ({
        ...row,
        email: maskEmail(row.email),
        name: maskName(row.name),
      })),
    });
  }),
);

adminAiRouter.get(
  '/usage/users/:id',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { from, to } = resolveRange(dateRangeSchema.parse(req.query));

    const [totals, daily, byModel, recent] = await Promise.all([
      query(
        `SELECT COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input), 0)::bigint AS tokens_input,
                COALESCE(SUM(tokens_output), 0)::bigint AS tokens_output,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE user_id = $1 AND created_at BETWEEN $2 AND $3`,
        [req.params.id, from, to],
      ),
      query(
        `SELECT DATE_TRUNC('day', created_at) AS day, COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE user_id = $1 AND created_at BETWEEN $2 AND $3
          GROUP BY 1 ORDER BY 1`,
        [req.params.id, from, to],
      ),
      query(
        `SELECT model, COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_estimate
           FROM ai_usage WHERE user_id = $1 AND created_at BETWEEN $2 AND $3
          GROUP BY 1 ORDER BY tokens DESC`,
        [req.params.id, from, to],
      ),
      // Metadata only — prompts and completions are never exposed here.
      query(
        `SELECT id, request_type, model, tokens_input, tokens_output, cost_estimate, created_at
           FROM ai_usage WHERE user_id = $1 ORDER BY created_at DESC LIMIT 25`,
        [req.params.id],
      ),
    ]);

    res.json({
      range: { from, to },
      totals: totals.rows[0],
      daily: daily.rows,
      byModel: byModel.rows,
      recentRequests: recent.rows,
    });
  }),
);

// ---------------------------------------------------------------------------
// Per-user quotas and model preferences
// ---------------------------------------------------------------------------
const quotaSchema = z.object({
  dailyRequestLimit: z.coerce.number().int().min(0).max(100_000).nullable().optional(),
  monthlyTokenLimit: z.coerce.number().int().min(0).nullable().optional(),
  monthlyCostLimitUsd: z.coerce.number().min(0).nullable().optional(),
  preferredProvider: z.string().trim().max(50).nullable().optional(),
  preferredModel: z.string().trim().max(100).nullable().optional(),
  aiDisabled: z.boolean().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

adminAiRouter.put(
  '/quotas/:userId',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { userId } = req.params;
    const data = quotaSchema.parse(req.body);

    const user = await query('SELECT id, email FROM users WHERE id = $1', [userId]);
    if (user.rows.length === 0) throw notFound('User not found');

    if (data.preferredProvider && data.preferredModel) {
      const model = await query(
        `SELECT id FROM ai_models WHERE provider_name = $1 AND model_name = $2 AND enabled = true`,
        [data.preferredProvider, data.preferredModel],
      );
      if (model.rows.length === 0) {
        throw badRequest(`${data.preferredProvider}:${data.preferredModel} is not a registered, enabled model.`);
      }
    }

    const result = await query(
      `INSERT INTO ai_user_quotas
         (user_id, daily_request_limit, monthly_token_limit, monthly_cost_limit_usd,
          preferred_provider, preferred_model, ai_disabled, notes, updated_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, false), $8, $9, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         daily_request_limit = EXCLUDED.daily_request_limit,
         monthly_token_limit = EXCLUDED.monthly_token_limit,
         monthly_cost_limit_usd = EXCLUDED.monthly_cost_limit_usd,
         preferred_provider = EXCLUDED.preferred_provider,
         preferred_model = EXCLUDED.preferred_model,
         ai_disabled = EXCLUDED.ai_disabled,
         notes = EXCLUDED.notes,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        userId,
        data.dailyRequestLimit ?? null,
        data.monthlyTokenLimit ?? null,
        data.monthlyCostLimitUsd ?? null,
        data.preferredProvider ?? null,
        data.preferredModel ?? null,
        data.aiDisabled,
        data.notes ?? null,
        req.user!.id,
      ],
    );

    await auditAs(req)({
      action: 'ai.quota_updated',
      targetType: 'user',
      targetId: userId,
      targetLabel: user.rows[0].email,
      metadata: { changes: data },
    });

    res.json({ quota: result.rows[0] });
  }),
);

adminAiRouter.delete(
  '/quotas/:userId',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    await query('DELETE FROM ai_user_quotas WHERE user_id = $1', [req.params.userId]);

    await auditAs(req)({
      action: 'ai.quota_cleared',
      targetType: 'user',
      targetId: req.params.userId,
    });

    res.json({ success: true });
  }),
);

// ---------------------------------------------------------------------------
// Global settings
// ---------------------------------------------------------------------------
const SETTABLE_KEYS = new Set([
  'ai.default_provider',
  'ai.default_model',
  'ai.monthly_budget_usd',
  'ai.free_tier_daily_requests',
  'ai.premium_tier_daily_requests',
]);

adminAiRouter.put(
  '/settings/:key',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { key } = req.params;
    if (!SETTABLE_KEYS.has(key)) {
      throw badRequest(`Unknown setting. Settable keys: ${[...SETTABLE_KEYS].join(', ')}`);
    }

    const { value, description } = z
      .object({ value: z.any(), description: z.string().max(500).optional() })
      .parse(req.body);

    const result = await query(
      `INSERT INTO system_settings (key, value, description, updated_by, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (key) DO UPDATE SET
         value = EXCLUDED.value,
         description = COALESCE(EXCLUDED.description, system_settings.description),
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [key, JSON.stringify(value), description ?? null, req.user!.id],
    );

    await auditAs(req)({
      action: 'ai.setting_updated',
      targetType: 'system_setting',
      targetId: key,
      metadata: { value },
    });

    res.json({ setting: result.rows[0] });
  }),
);
