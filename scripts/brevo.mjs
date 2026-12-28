// Brevo (formerly Sendinblue) transactional email helper — Node built-ins only.
// The API key is never committed: set BREVO_API_KEY in the environment or place it in
// a git-ignored `brevo.key` file at the repo root (or %TEMP%/opencode/brevo.key).
//
// Internal copies of every outgoing email go to the North Star team:
//   northstar20251@gmail.com, yusof@northstars.my, maryam@northstars.my, travel@northstars.my

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..');

export const INTERNAL_RECIPIENTS = [
  { email: 'northstar20251@gmail.com', name: 'North Star Travel' },
  { email: 'yusof@northstars.my', name: 'Yusof Nasir' },
  { email: 'maryam@northstars.my', name: 'Maryam' },
  { email: 'travel@northstars.my', name: 'North Star Travel' }
];

// The sender must be a verified sender (or domain) in your Brevo account.
export const BREVO_SENDER = {
  name: 'North Star Travel',
  email: process.env.BREVO_SENDER_EMAIL || 'northstar20251@gmail.com'
};

export function readBrevoKey() {
  if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim()) {
    return process.env.BREVO_API_KEY.trim();
  }
  const candidates = [
    join(REPO_ROOT, 'brevo.key'),
    join(REPO_ROOT, 'scripts', 'brevo.key'),
    join(tmpdir(), 'opencode', 'brevo.key')
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      const key = readFileSync(file, 'utf8').trim();
      if (key) return key;
    }
  }
  return '';
}

/**
 * Send a transactional email through Brevo.
 * `to` and `bcc` accept an email string or { email, name } objects (single or array).
 */
export async function sendBrevoEmail({ to, bcc = [], subject, text, html }) {
  const apiKey = readBrevoKey();
  if (!apiKey) {
    throw new Error(
      'No Brevo API key found. Set BREVO_API_KEY in the environment or create a git-ignored brevo.key file.'
    );
  }
  const normalise = (list) =>
    (Array.isArray(list) ? list : list ? [list] : []).map((item) =>
      typeof item === 'string' ? { email: item } : { email: item.email, name: item.name }
    );
  const body = {
    sender: BREVO_SENDER,
    to: normalise(to),
    bcc: normalise(bcc),
    subject,
    textContent: text,
    ...(html ? { htmlContent: html } : {})
  };
  // Do not duplicate a recipient that is already in `to`.
  const toSet = new Set(body.to.map((item) => item.email.toLowerCase()));
  body.bcc = body.bcc.filter((item) => !toSet.has(item.email.toLowerCase()));

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'content-type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Brevo HTTP ${res.status}: ${data.message || JSON.stringify(data)}`);
  }
  return data;
}
