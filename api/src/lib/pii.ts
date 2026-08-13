/**
 * PII handling helpers.
 *
 * The admin console works on real families' data, so the default posture is:
 * list views show masked identifiers, and unmasking is a deliberate, audited
 * action. These helpers are the single place that decides what "masked" means.
 */

/** a***@e***.co.nz — keeps the shape recognisable without revealing the address. */
export function maskEmail(email: string | null | undefined): string {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!domain) return maskText(email);

  const maskedLocal = local.length <= 1 ? '*' : `${local[0]}${'*'.repeat(Math.min(local.length - 1, 3))}`;

  const parts = domain.split('.');
  const maskedDomain = parts
    .map((part, index) =>
      index === parts.length - 1 || part.length <= 1
        ? part
        : `${part[0]}${'*'.repeat(Math.min(part.length - 1, 3))}`,
    )
    .join('.');

  return `${maskedLocal}@${maskedDomain}`;
}

/** "Aroha Ngata" -> "Aroha N." — enough for a counsellor to recognise a row. */
export function maskName(name: string | null | undefined): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].length <= 2 ? parts[0] : `${parts[0].slice(0, 2)}***`;
  }
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function maskText(value: string | null | undefined): string {
  if (!value) return '';
  if (value.length <= 2) return '*'.repeat(value.length);
  return `${value[0]}${'*'.repeat(Math.min(value.length - 2, 6))}${value[value.length - 1]}`;
}

export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return '*'.repeat(digits.length);
  return `${'*'.repeat(digits.length - 4)}${digits.slice(-4)}`;
}

/**
 * Escape untrusted text before interpolating it into HTML (transactional
 * emails carry user-supplied names, which would otherwise be raw markup).
 */
export function escapeHtml(value: string | null | undefined): string {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SENSITIVE_KEY_PATTERN =
  /(password|secret|token|api[_-]?key|authorization|cookie|ciphertext|backup[_-]?code|totp)/i;

/**
 * Strip secrets and truncate PII before a payload is written to the audit log
 * or a server log line.
 */
export function redactForLog(value: unknown, depth = 0): unknown {
  if (value == null || depth > 4) return value;

  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => redactForLog(item, depth + 1));
  }

  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = '[redacted]';
      } else if (/email/i.test(key) && typeof entry === 'string') {
        out[key] = maskEmail(entry);
      } else if (/^name$/i.test(key) && typeof entry === 'string') {
        out[key] = maskName(entry);
      } else {
        out[key] = redactForLog(entry, depth + 1);
      }
    }
    return out;
  }

  if (typeof value === 'string' && value.length > 500) {
    return `${value.slice(0, 500)}…`;
  }

  return value;
}
