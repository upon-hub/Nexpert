/**
 * Centralized secret loading. All required secrets are read once at module
 * initialization and validated. Importing this module is sufficient to enforce
 * the startup check — there is no fallback path for missing secrets in any
 * environment, so callers can rely on the exported values being present.
 */

function requireSecret(name: string, opts: { minLength?: number } = {}): string {
  const value = process.env[name];
  if (!value || value.length === 0) {
    throw new Error(`${name} must be set. Refusing to start without it.`);
  }
  if (opts.minLength && value.length < opts.minLength) {
    throw new Error(
      `${name} must be at least ${opts.minLength} characters. Refusing to start with a weak secret.`,
    );
  }
  return value;
}

export const JWT_SECRET = requireSecret('JWT_SECRET', { minLength: 32 });
