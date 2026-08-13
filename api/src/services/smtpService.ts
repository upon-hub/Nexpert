/**
 * SMTP delivery and the admin-maintained SMTP profiles behind it.
 *
 * Credentials are stored envelope-encrypted (AES-256-GCM) and only ever
 * decrypted in-process at send time — they are never returned by the API, not
 * even to an admin. The client speaks enough of RFC 5321 to authenticate and
 * deliver a message, which keeps this free of a mail dependency.
 */
import net from 'net';
import tls from 'tls';
import { query } from '../config/database.js';
import { decryptSecret, encryptSecret, encryptionAvailable } from '../lib/crypto.js';

export interface SmtpConfig {
  host: string;
  port: number;
  /** Implicit TLS on connect (port 465). Otherwise STARTTLS is negotiated. */
  implicitTls: boolean;
  requireTls: boolean;
  username?: string | null;
  password?: string | null;
  fromEmail: string;
  fromName?: string | null;
}

export interface SmtpMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const CONNECT_TIMEOUT_MS = 10_000;
const COMMAND_TIMEOUT_MS = 15_000;

class SmtpSession {
  private socket: net.Socket | tls.TLSSocket;
  private buffer = '';
  private pending: { resolve: (value: string) => void; reject: (err: Error) => void } | null = null;
  private closed = false;

  constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    this.attach();
  }

  private attach(): void {
    this.socket.setEncoding('utf8');
    this.socket.on('data', (chunk: string) => this.onData(chunk));
    this.socket.on('error', (err) => this.fail(err));
    this.socket.on('close', () => {
      this.closed = true;
      this.fail(new Error('SMTP connection closed unexpectedly'));
    });
  }

  private onData(chunk: string): void {
    this.buffer += chunk;
    if (!this.buffer.endsWith('\n')) return;

    // Multi-line replies continue with "250-"; the final line is "250 " (or
    // just the bare code), so only then is the reply complete.
    const lines = this.buffer.split(/\r?\n/).filter((line) => line.length > 0);
    const last = lines[lines.length - 1];
    if (!last || !/^\d{3}(?: |$)/.test(last)) return;

    const reply = this.buffer;
    this.buffer = '';
    const waiter = this.pending;
    this.pending = null;
    waiter?.resolve(reply);
  }

  private fail(err: Error): void {
    const waiter = this.pending;
    this.pending = null;
    waiter?.reject(err);
  }

  private read(): Promise<string> {
    if (this.closed) return Promise.reject(new Error('SMTP connection is closed'));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending = null;
        reject(new Error('Timed out waiting for the SMTP server to reply'));
      }, COMMAND_TIMEOUT_MS);

      this.pending = {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      };
    });
  }

  /** Send a command and assert the reply code, redacting the command in errors. */
  async command(line: string, expected: number, label = line.split(' ')[0]): Promise<string> {
    this.socket.write(`${line}\r\n`);
    const reply = await this.read();
    const code = Number(reply.trim().slice(0, 3));
    if (Math.floor(code / 100) !== Math.floor(expected / 100)) {
      throw new Error(`SMTP ${label} failed: ${reply.trim().split('\n')[0]}`);
    }
    return reply;
  }

  async greeting(): Promise<string> {
    return this.read();
  }

  /** Upgrade the plain socket in place after a 220 response to STARTTLS. */
  async upgradeToTls(host: string): Promise<void> {
    const plain = this.socket as net.Socket;
    plain.removeAllListeners('data');
    plain.removeAllListeners('error');
    plain.removeAllListeners('close');

    this.socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
      const secure = tls.connect({ socket: plain, servername: host }, () => resolve(secure));
      secure.once('error', reject);
    });
    this.buffer = '';
    this.attach();
  }

  end(): void {
    this.closed = true;
    this.socket.removeAllListeners('close');
    this.socket.end();
    this.socket.destroy();
  }
}

async function connect(config: SmtpConfig): Promise<SmtpSession> {
  const socket = await new Promise<net.Socket | tls.TLSSocket>((resolve, reject) => {
    const timer = setTimeout(() => {
      sock.destroy();
      reject(new Error(`Timed out connecting to ${config.host}:${config.port}`));
    }, CONNECT_TIMEOUT_MS);

    const onReady = () => {
      clearTimeout(timer);
      resolve(sock);
    };

    const sock = config.implicitTls
      ? tls.connect({ host: config.host, port: config.port, servername: config.host }, onReady)
      : net.connect({ host: config.host, port: config.port }, onReady);

    sock.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  return new SmtpSession(socket);
}

async function handshake(config: SmtpConfig): Promise<SmtpSession> {
  const session = await connect(config);
  const clientName = process.env.SMTP_EHLO_NAME || 'nexpert.co.nz';

  await session.greeting();
  let ehlo = await session.command(`EHLO ${clientName}`, 250);

  if (!config.implicitTls && /STARTTLS/i.test(ehlo)) {
    await session.command('STARTTLS', 220);
    await session.upgradeToTls(config.host);
    ehlo = await session.command(`EHLO ${clientName}`, 250);
  } else if (!config.implicitTls && config.requireTls) {
    session.end();
    throw new Error('Server does not advertise STARTTLS but TLS is required by this profile');
  }

  if (config.username && config.password) {
    if (/AUTH[ =-][^\n]*PLAIN/i.test(ehlo)) {
      const payload = Buffer.from(`\0${config.username}\0${config.password}`).toString('base64');
      await session.command(`AUTH PLAIN ${payload}`, 235, 'AUTH');
    } else {
      await session.command('AUTH LOGIN', 334, 'AUTH');
      await session.command(Buffer.from(config.username).toString('base64'), 334, 'AUTH username');
      await session.command(Buffer.from(config.password).toString('base64'), 235, 'AUTH password');
    }
  }

  return session;
}

/** RFC 2047 encoding so non-ASCII subjects (te reo macrons) survive transit. */
function encodeHeader(value: string): string {
  // eslint-disable-next-line no-control-regex
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

function buildMime(config: SmtpConfig, message: SmtpMessage): string {
  const boundary = `nxp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  const from = config.fromName
    ? `${encodeHeader(config.fromName)} <${config.fromEmail}>`
    : config.fromEmail;

  const headers = [
    `From: ${from}`,
    `To: ${message.to}`,
    `Subject: ${encodeHeader(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].join('\r\n');

  const text = message.text ?? message.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  const body = [
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(text, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(message.html, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
    `--${boundary}--`,
    '',
  ].join('\r\n');

  return `${headers}\r\n\r\n${body}`;
}

/** Verify a profile end to end without delivering anything. */
export async function verifySmtpConnection(config: SmtpConfig): Promise<void> {
  const session = await handshake(config);
  try {
    await session.command('NOOP', 250);
  } finally {
    try {
      await session.command('QUIT', 221);
    } catch {
      /* the server may just drop the connection */
    }
    session.end();
  }
}

export async function sendViaSmtp(config: SmtpConfig, message: SmtpMessage): Promise<void> {
  const session = await handshake(config);
  try {
    await session.command(`MAIL FROM:<${config.fromEmail}>`, 250);
    await session.command(`RCPT TO:<${message.to}>`, 250);
    await session.command('DATA', 354);

    // Dot-stuffing: a line of "." alone would otherwise terminate the message.
    const mime = buildMime(config, message).replace(/\r\n\./g, '\r\n..');
    await session.command(`${mime}\r\n.`, 250, 'message body');
  } finally {
    try {
      await session.command('QUIT', 221);
    } catch {
      /* ignore */
    }
    session.end();
  }
}

// ---------------------------------------------------------------------------
// Stored profiles
// ---------------------------------------------------------------------------

export interface SmtpSettingRow {
  id: string;
  name: string | null;
  provider: string;
  host: string | null;
  port: number | null;
  use_tls: boolean;
  username: string | null;
  from_email: string | null;
  from_name: string | null;
  is_default: boolean;
  is_active: boolean;
  has_password: boolean;
  last_tested_at: string | null;
  last_test_ok: boolean | null;
  last_test_error: string | null;
  created_at: string;
  updated_at: string;
}

const SAFE_COLUMNS = `id, name, provider, host, port, use_tls, username, from_email, from_name,
       is_default, is_active, (password_ciphertext IS NOT NULL) AS has_password,
       last_tested_at, last_test_ok, last_test_error, created_at, updated_at`;

export async function listSmtpSettings(): Promise<SmtpSettingRow[]> {
  const result = await query(
    `SELECT ${SAFE_COLUMNS} FROM smtp_settings ORDER BY is_default DESC, created_at DESC`,
  );
  return result.rows;
}

export async function getSmtpSetting(id: string): Promise<SmtpSettingRow | null> {
  const result = await query(`SELECT ${SAFE_COLUMNS} FROM smtp_settings WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export interface SmtpSettingInput {
  name?: string;
  provider: string;
  host?: string | null;
  port?: number | null;
  useTls?: boolean;
  username?: string | null;
  /** Plaintext; encrypted before it touches the database. Omit to keep existing. */
  password?: string | null;
  fromEmail?: string | null;
  fromName?: string | null;
  isDefault?: boolean;
  isActive?: boolean;
}

function encryptPassword(password: string | null | undefined) {
  if (password == null || password === '') return null;
  if (!encryptionAvailable()) {
    throw new Error('ENCRYPTION_KEY is not configured — refusing to store an SMTP password in the clear.');
  }
  return encryptSecret(password);
}

export async function createSmtpSetting(input: SmtpSettingInput, actorId: string): Promise<SmtpSettingRow> {
  const encrypted = encryptPassword(input.password);

  if (input.isDefault) {
    await query(`UPDATE smtp_settings SET is_default = false WHERE is_default = true`);
  }

  const result = await query(
    `INSERT INTO smtp_settings
       (name, provider, host, port, use_tls, username, password_ciphertext, password_iv, password_tag,
        from_email, from_name, is_default, is_active, updated_by)
     VALUES ($1, $2, $3, $4, COALESCE($5, true), $6, $7, $8, $9, $10, $11, COALESCE($12, false), COALESCE($13, true), $14)
     RETURNING ${SAFE_COLUMNS}`,
    [
      input.name ?? null,
      input.provider,
      input.host ?? null,
      input.port ?? null,
      input.useTls,
      input.username ?? null,
      encrypted?.ciphertext ?? null,
      encrypted?.iv ?? null,
      encrypted?.tag ?? null,
      input.fromEmail ?? null,
      input.fromName ?? null,
      input.isDefault,
      input.isActive,
      actorId,
    ],
  );

  return result.rows[0];
}

export async function updateSmtpSetting(
  id: string,
  input: Partial<SmtpSettingInput>,
  actorId: string,
): Promise<SmtpSettingRow | null> {
  const sets: string[] = [];
  const values: unknown[] = [];

  const assign = (column: string, value: unknown) => {
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  };

  if (input.name !== undefined) assign('name', input.name);
  if (input.provider !== undefined) assign('provider', input.provider);
  if (input.host !== undefined) assign('host', input.host);
  if (input.port !== undefined) assign('port', input.port);
  if (input.useTls !== undefined) assign('use_tls', input.useTls);
  if (input.username !== undefined) assign('username', input.username);
  if (input.fromEmail !== undefined) assign('from_email', input.fromEmail);
  if (input.fromName !== undefined) assign('from_name', input.fromName);
  if (input.isActive !== undefined) assign('is_active', input.isActive);

  if (input.password !== undefined) {
    const encrypted = encryptPassword(input.password);
    assign('password_ciphertext', encrypted?.ciphertext ?? null);
    assign('password_iv', encrypted?.iv ?? null);
    assign('password_tag', encrypted?.tag ?? null);
  }

  if (input.isDefault === true) {
    await query(`UPDATE smtp_settings SET is_default = false WHERE is_default = true AND id <> $1`, [id]);
    assign('is_default', true);
  } else if (input.isDefault === false) {
    assign('is_default', false);
  }

  if (sets.length === 0) return getSmtpSetting(id);

  assign('updated_by', actorId);
  sets.push('updated_at = NOW()');
  values.push(id);

  const result = await query(
    `UPDATE smtp_settings SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING ${SAFE_COLUMNS}`,
    values,
  );
  return result.rows[0] ?? null;
}

export async function deleteSmtpSetting(id: string): Promise<boolean> {
  const result = await query(`DELETE FROM smtp_settings WHERE id = $1 RETURNING id`, [id]);
  return result.rows.length > 0;
}

/** Load a stored profile as a usable config, decrypting the password. */
export async function loadSmtpConfig(id?: string): Promise<SmtpConfig | null> {
  const result = id
    ? await query(`SELECT * FROM smtp_settings WHERE id = $1 AND is_active = true`, [id])
    : await query(
        `SELECT * FROM smtp_settings
          WHERE is_active = true AND is_default = true AND host IS NOT NULL
          ORDER BY updated_at DESC LIMIT 1`,
      );

  const row = result.rows[0];
  if (!row || !row.host) return null;

  let password: string | null = null;
  if (row.password_ciphertext && row.password_iv && row.password_tag) {
    password = decryptSecret({
      ciphertext: row.password_ciphertext,
      iv: row.password_iv,
      tag: row.password_tag,
    });
  }

  const port = row.port ?? (row.use_tls ? 587 : 25);

  return {
    host: row.host,
    port,
    implicitTls: port === 465,
    requireTls: row.use_tls !== false,
    username: row.username,
    password,
    fromEmail: row.from_email || process.env.FROM_EMAIL || 'noreply@nexpert.co.nz',
    fromName: row.from_name || 'Nexpert',
  };
}

export async function recordTestResult(id: string, ok: boolean, error?: string): Promise<void> {
  await query(
    `UPDATE smtp_settings
        SET last_tested_at = NOW(), last_test_ok = $2, last_test_error = $3
      WHERE id = $1`,
    [id, ok, ok ? null : (error ?? 'Unknown error').slice(0, 1000)],
  );
}
