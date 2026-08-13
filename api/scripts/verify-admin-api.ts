/**
 * End-to-end check of the admin surface against a throwaway Postgres.
 *
 *   npm run verify:admin
 *
 * Boots an embedded Postgres, applies schema.sql plus the 0004 migration,
 * starts the real Express app, and walks the flows that matter:
 * MFA-gated admin login, role enforcement, PII masking, session revocation,
 * SMTP secret handling and the audit trail.
 *
 * Nothing here touches a developer's own database — the cluster is created in a
 * temp directory and destroyed on exit.
 */
import { chmodSync, chownSync, mkdtempSync, rmSync, readFileSync } from 'fs';
import { tmpdir, userInfo } from 'os';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import bcrypt from 'bcrypt';
import EmbeddedPostgres from 'embedded-postgres';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = mkdtempSync(join(tmpdir(), 'nexpert-admin-verify-'));
// embedded-postgres drops privileges to the `postgres` user when the script is
// run as root (CI containers), so initdb needs to own the cluster directory.
if (userInfo().uid === 0) {
  try {
    const uid = Number(execSync('id -u postgres').toString().trim());
    const gid = Number(execSync('id -g postgres').toString().trim());
    chownSync(dbDir, uid, gid);
  } catch {
    chmodSync(dbDir, 0o777);
  }
}
const PG_PORT = 55432 + Math.floor(Math.random() * 500);
const API_PORT = 4400 + Math.floor(Math.random() * 500);

let passed = 0;
let failed = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ ${label}`, detail !== undefined ? JSON.stringify(detail) : '');
  }
}

const base = () => `http://127.0.0.1:${API_PORT}/api`;

async function call(
  path: string,
  opts: { method?: string; token?: string; body?: unknown } = {},
): Promise<{ status: number; body: any }> {
  const res = await fetch(`${base()}${path}`, {
    method: opts.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: dbDir,
    user: 'postgres',
    password: 'postgres',
    port: PG_PORT,
    persistent: false,
  });

  console.log('Starting embedded Postgres...');
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('nexpert_verify');

  const databaseUrl = `postgresql://postgres:postgres@127.0.0.1:${PG_PORT}/nexpert_verify`;
  process.env.DATABASE_URL = databaseUrl;
  process.env.JWT_SECRET = 'verify-only-secret-value-at-least-32-chars-long';
  process.env.ENCRYPTION_KEY = 'b'.repeat(64);
  process.env.NODE_ENV = 'test';
  process.env.REQUIRE_ADMIN_MFA = 'true';
  process.env.PORT = String(API_PORT);
  process.env.FRONTEND_URL = 'http://localhost:3000';
  delete process.env.RESEND_API_KEY;

  const client = pg.getPgClient('nexpert_verify', '127.0.0.1');
  await client.connect();

  console.log('Applying schema + admin migration...');
  await client.query(readFileSync(join(__dirname, '..', 'src', 'db', 'schema.sql'), 'utf-8'));
  // Re-running 0004 over a fresh schema also proves the migration is idempotent.
  await client.query(readFileSync(join(__dirname, '..', 'src', 'db', 'migrations', '0004_admin_mgmt.sql'), 'utf-8'));

  const adminPassword = 'AdminPassword123';
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const admin = await client.query(
    `INSERT INTO users (email, password_hash, name, account_type, role, email_verified)
     VALUES ('root@nexpert.test', $1, 'Root Admin', 'parent', 'superadmin', true) RETURNING id`,
    [adminHash],
  );
  const adminId = admin.rows[0].id;

  const memberHash = await bcrypt.hash('MemberPassword123', 10);
  const member = await client.query(
    `INSERT INTO users (email, password_hash, name, account_type, email_verified)
     VALUES ('whanau@nexpert.test', $1, 'Aroha Ngata', 'parent', true) RETURNING id`,
    [memberHash],
  );
  const memberId = member.rows[0].id;

  await client.query(
    `INSERT INTO ai_providers (name, display_name, enabled, default_model)
     VALUES ('gemini', 'Google Gemini', true, 'gemini-2.0-flash')`,
  );
  await client.query(
    `INSERT INTO ai_models (provider_name, model_name, cost_tier, enabled)
     VALUES ('gemini', 'gemini-2.0-flash', 'BASIC', true)`,
  );
  await client.query(
    `INSERT INTO ai_usage (user_id, request_type, model, tokens_input, tokens_output, cost_estimate)
     VALUES ($1, 'chat', 'gemini:gemini-2.0-flash', 1200, 400, 0.0004)`,
    [memberId],
  );

  console.log('Starting API...');
  await import('../src/index.js');
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const { generateTotp, currentStep } = await import('../src/lib/totp.js');

  console.log('\nAuth + MFA enforcement');
  const login1 = await call('/auth/login', {
    method: 'POST',
    body: { email: 'root@nexpert.test', password: adminPassword },
  });
  check('login succeeds without MFA enrolled', login1.status === 200 && !!login1.body.token, login1.body);
  const preMfaToken = login1.body.token as string;

  const blocked = await call('/admin/overview', { token: preMfaToken });
  check('admin route refuses a session with no second factor', blocked.status === 403, blocked.body);
  check('refusal tells the client to enrol', blocked.body.code === 'mfa_enrollment_required', blocked.body);

  const setup = await call('/auth/mfa/setup', { method: 'POST', token: preMfaToken });
  check('MFA setup returns a secret + otpauth URI', !!setup.body.secret && !!setup.body.otpauthUri);

  const enable = await call('/auth/mfa/enable', {
    method: 'POST',
    token: preMfaToken,
    body: { code: generateTotp(setup.body.secret, currentStep()) },
  });
  check('MFA enable returns backup codes', enable.status === 200 && enable.body.backupCodes?.length === 10, enable.body);
  const backupCode = enable.body.backupCodes?.[0];

  const stillBlocked = await call('/admin/overview', { token: preMfaToken });
  check('pre-enrolment session still cannot reach admin', stillBlocked.status === 403, stillBlocked.body);

  const login2 = await call('/auth/login', {
    method: 'POST',
    body: { email: 'root@nexpert.test', password: adminPassword },
  });
  check('login now returns an MFA challenge', login2.body.mfaRequired === true && !!login2.body.mfaToken, login2.body);
  check('login no longer returns a session token', !login2.body.token, login2.body);

  const replay = await call('/auth/login/mfa', {
    method: 'POST',
    body: { mfaToken: login2.body.mfaToken, code: generateTotp(setup.body.secret, currentStep()) },
  });
  check('a code already used for enrolment cannot be replayed', replay.status === 401, replay.body);

  const wrongCode = await call('/auth/login/mfa', {
    method: 'POST',
    body: { mfaToken: login2.body.mfaToken, code: '000000' },
  });
  check('wrong TOTP is rejected', wrongCode.status === 401, wrongCode.body);

  // The code used during enrolment is burnt; a real user waits for the next
  // one, which is still inside the acceptance window.
  const step2 = await call('/auth/login/mfa', {
    method: 'POST',
    body: { mfaToken: login2.body.mfaToken, code: generateTotp(setup.body.secret, currentStep() + 1) },
  });
  check('correct TOTP yields a session', step2.status === 200 && !!step2.body.token, step2.body);
  let adminToken = step2.body.token as string;

  const overview = await call('/admin/overview', { token: adminToken });
  check('verified admin session reaches /admin/overview', overview.status === 200, overview.body);
  check('overview counts users', overview.body.users?.total >= 2, overview.body.users);

  console.log('\nBackup codes');
  const login3 = await call('/auth/login', {
    method: 'POST',
    body: { email: 'root@nexpert.test', password: adminPassword },
  });
  const viaBackup = await call('/auth/login/mfa', {
    method: 'POST',
    body: { mfaToken: login3.body.mfaToken, code: backupCode },
  });
  check('a backup code completes the challenge', viaBackup.status === 200, viaBackup.body);
  const reuse = await call('/auth/login/mfa', {
    method: 'POST',
    body: { mfaToken: login3.body.mfaToken, code: backupCode },
  });
  check('the same backup code cannot be reused', reuse.status === 401, reuse.body);
  adminToken = viaBackup.body.token;

  console.log('\nRole enforcement');
  const memberLogin = await call('/auth/login', {
    method: 'POST',
    body: { email: 'whanau@nexpert.test', password: 'MemberPassword123' },
  });
  const memberToken = memberLogin.body.token as string;
  const memberAttempt = await call('/admin/users', { token: memberToken });
  check('an ordinary user cannot list users', memberAttempt.status === 403, memberAttempt.body);
  const memberCoupon = await call('/coupons', { method: 'POST', token: memberToken, body: { code: 'FREE100', discountType: 'percentage', discountValue: 100 } });
  check('an ordinary user cannot mint coupons', memberCoupon.status === 403, memberCoupon.body);

  console.log('\nPII masking');
  const masked = await call('/admin/users?q=whanau', { token: adminToken });
  const maskedUser = masked.body.users?.[0];
  check('list is masked by default', masked.body.masked === true && !maskedUser?.email.includes('whanau'), maskedUser);
  const revealed = await call('/admin/users?q=whanau&reveal=true&reason=support+ticket+42', { token: adminToken });
  check('reveal returns the real address', revealed.body.users?.[0]?.email === 'whanau@nexpert.test', revealed.body.users?.[0]);

  const audit = await call('/admin/audit?action=user.pii_revealed', { token: adminToken });
  check('the reveal was audited', audit.body.total >= 1, audit.body);
  check('audit masks the actor email', !JSON.stringify(audit.body.entries?.[0] ?? {}).includes('root@nexpert.test'), audit.body.entries?.[0]);

  console.log('\nUser management');
  const created = await call('/admin/users', {
    method: 'POST',
    token: adminToken,
    body: { email: 'new.student@nexpert.test', name: 'New Student', accountType: 'student' },
  });
  check('admin can create a student account', created.status === 201, created.body);
  const newUserId = created.body.user?.id;

  const patched = await call(`/admin/users/${newUserId}`, {
    method: 'PATCH',
    token: adminToken,
    body: { name: 'Renamed Student' },
  });
  check('admin can edit an account', patched.body.user?.name === 'Renamed Student', patched.body);

  const resetSent = await call(`/admin/users/${newUserId}/password-reset`, { method: 'POST', token: adminToken });
  check('admin can trigger a password reset', resetSent.status === 200, resetSent.body);
  const storedToken = await client.query('SELECT password_reset_token FROM users WHERE id = $1', [newUserId]);
  check(
    'the reset token is stored hashed, not raw',
    /^[0-9a-f]{64}$/.test(storedToken.rows[0].password_reset_token ?? ''),
    storedToken.rows[0],
  );

  const selfRole = await call(`/admin/users/${adminId}/role`, {
    method: 'PATCH',
    token: adminToken,
    body: { role: 'user' },
  });
  check('an admin cannot demote themselves', selfRole.status === 403, selfRole.body);

  console.log('\nSession revocation');
  const beforeRevoke = await call('/auth/me', { token: memberToken });
  check('member session works before revocation', beforeRevoke.status === 200);
  await call(`/admin/users/${memberId}/force-logout`, { method: 'POST', token: adminToken });
  const afterRevoke = await call('/auth/me', { token: memberToken });
  check('forced logout invalidates the outstanding token', afterRevoke.status === 401, afterRevoke.body);

  console.log('\nSMTP profiles');
  const smtp = await call('/admin/email/smtp', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Primary',
      provider: 'custom_smtp',
      host: 'smtp.example.test',
      port: 587,
      username: 'mailer',
      password: 'super-secret',
      fromEmail: 'noreply@nexpert.test',
      isDefault: false,
      isActive: true,
    },
  });
  check('admin can create an SMTP profile', smtp.status === 201, smtp.body);
  check('the API never echoes the password back', !JSON.stringify(smtp.body).includes('super-secret'), smtp.body);
  check('but records that one is set', smtp.body.setting?.has_password === true, smtp.body.setting);

  const stored = await client.query('SELECT password_ciphertext, encrypted_password FROM smtp_settings WHERE id = $1', [
    smtp.body.setting.id,
  ]);
  check('the password is encrypted at rest', !!stored.rows[0].password_ciphertext && !stored.rows[0].password_ciphertext.includes('super-secret'));
  check('the legacy plaintext column is untouched', stored.rows[0].encrypted_password === null);

  const smtpGet = await call(`/admin/email/smtp/${smtp.body.setting.id}`, { token: adminToken });
  check('the profile can be fetched by id', smtpGet.status === 200 && smtpGet.body.setting?.id === smtp.body.setting.id, smtpGet.body);

  const smtpDelete = await call(`/admin/email/smtp/${smtp.body.setting.id}`, { method: 'DELETE', token: adminToken });
  check('deleting a profile returns 204 with no body', smtpDelete.status === 204 && Object.keys(smtpDelete.body).length === 0, smtpDelete);

  console.log('\nAI governance');
  const aiConfig = await call('/admin/ai/config', { token: adminToken });
  check('AI config lists providers and models', aiConfig.body.providers?.length >= 1 && aiConfig.body.models?.length >= 1);
  check('credential presence is reported without values', typeof aiConfig.body.credentialsConfigured?.gemini === 'boolean');

  const badRoute = await call('/admin/ai/routing/chat', {
    method: 'PUT',
    token: adminToken,
    body: { primaryProvider: 'gemini', primaryModel: 'does-not-exist' },
  });
  check('routing to an unregistered model is rejected', badRoute.status === 400, badRoute.body);

  const goodRoute = await call('/admin/ai/routing/chat', {
    method: 'PUT',
    token: adminToken,
    body: { primaryProvider: 'gemini', primaryModel: 'gemini-2.0-flash', maxTokens: 1024, temperature: 0.5 },
  });
  check('routing to a registered model is accepted', goodRoute.status === 200, goodRoute.body);

  const usage = await call('/admin/ai/usage', { token: adminToken });
  check('usage totals include the seeded request', Number(usage.body.totals?.requests) === 1, usage.body.totals);
  const usageByUser = await call('/admin/ai/usage/users', { token: adminToken });
  check('per-user usage is masked', usageByUser.body.users?.[0]?.email?.includes('*'), usageByUser.body.users?.[0]);

  const quota = await call(`/admin/ai/quotas/${memberId}`, {
    method: 'PUT',
    token: adminToken,
    body: { dailyRequestLimit: 3, monthlyCostLimitUsd: 5, aiDisabled: false },
  });
  check('a per-user quota can be set', quota.status === 200 && quota.body.quota?.daily_request_limit === 3, quota.body);

  const quotaCleared = await call(`/admin/ai/quotas/${memberId}`, { method: 'DELETE', token: adminToken });
  check('clearing a quota returns 204 with no body', quotaCleared.status === 204 && Object.keys(quotaCleared.body).length === 0, quotaCleared);

  const spareModel = await call('/admin/ai/models', {
    method: 'POST',
    token: adminToken,
    body: { providerName: 'gemini', modelName: 'gemini-1.5-flash', costTier: 'BASIC' },
  });
  check('a second model can be registered', spareModel.status === 201, spareModel.body);
  const modelDeleted = await call(`/admin/ai/models/${spareModel.body.model.id}`, { method: 'DELETE', token: adminToken });
  check('deleting an unrouted model returns 204', modelDeleted.status === 204 && Object.keys(modelDeleted.body).length === 0, modelDeleted);

  const routedModelDeleteAttempt = await call(
    `/admin/ai/models/${aiConfig.body.models.find((m: any) => m.model_name === 'gemini-2.0-flash')?.id}`,
    { method: 'DELETE', token: adminToken },
  );
  check('deleting a model still in use by a routing policy is rejected', routedModelDeleteAttempt.status === 400, routedModelDeleteAttempt.body);

  console.log('\nSubscriptions');
  const subOverride = await call(`/admin/subscriptions/users/${memberId}`, {
    method: 'PUT',
    token: adminToken,
    body: { tier: 'premium', reason: 'pilot school comp' },
  });
  check('a subscription can be overridden via the users/:id path', subOverride.status === 200 && subOverride.body.subscription?.tier === 'premium', subOverride.body);
  const subList = await call('/admin/subscriptions?tier=premium', { token: adminToken });
  check('the override shows up in the subscriptions list', subList.body.subscriptions?.some((s: any) => s.user_id === memberId), subList.body);

  console.log(`\n${passed} passed, ${failed} failed`);

  await client.end();
  await pg.stop();
  rmSync(dbDir, { recursive: true, force: true });
  process.exit(failed === 0 ? 0 : 1);
}

main().catch(async (err) => {
  console.error('Verification run failed:', err);
  rmSync(dbDir, { recursive: true, force: true });
  process.exit(1);
});
