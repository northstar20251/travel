#!/usr/bin/env node
// Add or update a custom quote in data/quotes.json for the static /en/pay/ lookup.
//
// Nothing secret is stored: only a SHA-256 hash of "email:CODE" goes into the JSON.
// Raw email addresses and booking codes stay out of the repository.
//
// Usage:
//   node scripts/add-quote.mjs --email customer@example.com \
//     --title "Malaysia 7 days, 6 nights — private tour" \
//     --amount "RM 7,900.00" \
//     --url "https://buy.stripe.com/..." \
//     [--code NS-AB12CD] [--notes "Includes ..."] [--expires 2027-01-31T23:59:59Z] \
//     [--send]
//
//   --code   Optional. Auto-generates NS- + 6 random uppercase alphanumerics.
//   --send   Sends the quote email to the customer via Brevo (needs BREVO_API_KEY);
//            the four North Star inboxes are added as BCC automatically.
//
// Get a Stripe Payment Link for the quoted amount in the Stripe dashboard
// (NORTH STAR SERVICES account) and pass it as --url.
import { createHash, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INTERNAL_RECIPIENTS, sendBrevoEmail } from './brevo.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..');
const QUOTES_FILE = join(REPO_ROOT, 'data', 'quotes.json');
const PAY_URL = 'https://northstars.my/en/pay/';
const STRIPE_PREFIX = 'https://buy.stripe.com/';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function fail(message) {
  console.error('Error: ' + message);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    if (key === 'help' || key === 'send') {
      args[key] = true;
      continue;
    }
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) fail(`missing value for --${key}`);
    args[key] = value;
    i++;
  }
  return args;
}

function generateCode() {
  let out = 'NS-';
  for (let i = 0; i < 6; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

function hashLookup(email, code) {
  return createHash('sha256')
    .update(`${email.trim().toLowerCase()}:${code.trim().toUpperCase()}`)
    .digest('hex');
}

function loadQuotes() {
  if (!existsSync(QUOTES_FILE)) return [];
  const raw = readFileSync(QUOTES_FILE, 'utf8').trim();
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) fail('data/quotes.json must contain a JSON array');
  return parsed;
}

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.email || !args.title || !args.amount || !args.url) {
  console.log(`Usage: node scripts/add-quote.mjs --email <customer email> --title "<package title>" --amount "RM 7,900.00" --url "https://buy.stripe.com/..." [--code NS-XXXXXX] [--notes "..."] [--expires 2027-01-31T23:59:59Z] [--send]

--url must be a Stripe Payment Link (https://buy.stripe.com/...).
--code auto-generates NS- plus 6 characters when omitted.
--send emails the quote to the customer via Brevo and BCCs:
  ${INTERNAL_RECIPIENTS.map((r) => r.email).join(', ')}`);
  process.exit(args.help ? 0 : 1);
}

const email = args.email.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(`invalid email address: ${args.email}`);

const code = (args.code || generateCode()).trim().toUpperCase();
if (!/^[A-Z0-9-]{4,32}$/.test(code)) fail('--code must be 4–32 characters (A–Z, 0–9, hyphen)');

const url = args.url.trim();
if (!url.startsWith(STRIPE_PREFIX) || url.startsWith(STRIPE_PREFIX + 'test_')) {
  fail('--url must be a live Stripe Payment Link starting with https://buy.stripe.com/');
}
if (!/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(url)) {
  fail('--url does not look like a Stripe Payment Link (https://buy.stripe.com/<id>)');
}

// Quotes are valid for 30 days unless an explicit expiry is supplied — this keeps the
// customer email ("valid for 30 days") in sync with the expiry enforced by /pay/.
let expiresAt;
if (args.expires) {
  const parsed = new Date(args.expires);
  if (Number.isNaN(parsed.getTime())) fail('--expires must be an ISO-8601 date/time, e.g. 2027-01-31T23:59:59Z');
  expiresAt = parsed.toISOString();
} else {
  expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
}

const entry = {
  lookup_hash: hashLookup(email, code),
  package_title: args.title.trim(),
  ...(args.notes ? { notes: args.notes.trim() } : {}),
  amount_display: args.amount.trim(),
  stripe_payment_link: url,
  expires_at: expiresAt
};

const quotes = loadQuotes();
const index = quotes.findIndex((q) => q.lookup_hash === entry.lookup_hash);
if (index >= 0) quotes[index] = entry;
else quotes.push(entry);
mkdirSync(dirname(QUOTES_FILE), { recursive: true });
writeFileSync(QUOTES_FILE, JSON.stringify(quotes, null, 2) + '\n', 'utf8');

const expiryText = expiresAt
  ? `This quote is valid until ${new Date(expiresAt).toUTCString()}.`
  : 'This quote is valid for 30 days from today.';

const subject = `Your North Star Travel quote — ${entry.package_title} (${entry.amount_display})`;
const bodyText = `Hello,

Thank you for speaking with North Star Travel. Your personalised quote is ready:

Package: ${entry.package_title}
Amount: ${entry.amount_display}
Booking code: ${code}
${entry.notes ? `\nNotes: ${entry.notes}\n` : '\n'}How to view and pay securely:
1. Open ${PAY_URL}
2. Enter your email address (${email}) and the booking code above.
3. Review your quote and click "Pay now" — you will be taken to Stripe's secure checkout.

${expiryText}

If you have any questions, simply reply to this email or message us on WhatsApp at +60 11-5782 9925.

Warm regards,
North Star Travel`;

console.log(`\nSaved quote (${index >= 0 ? 'updated' : 'added'}) in data/quotes.json`);
console.log(`  Package : ${entry.package_title}`);
console.log(`  Amount  : ${entry.amount_display}`);
console.log(`  Code    : ${code}  (customer only — not stored)`);
console.log(`  Expires : ${expiresAt || 'not set'}`);
console.log('\n--- Brevo email (copy & paste) ---');
console.log(`Subject: ${subject}\n`);
console.log(bodyText);
console.log('--- end of email ---\n');

if (args.send) {
  try {
    const result = await sendBrevoEmail({
      to: email,
      bcc: INTERNAL_RECIPIENTS,
      subject,
      text: bodyText
    });
    console.log(`Brevo: email sent (messageId ${result.messageId || 'n/a'}) to ${email}, BCC ${INTERNAL_RECIPIENTS.map((r) => r.email).join(', ')}`);
  } catch (error) {
    console.error('Brevo send failed: ' + error.message);
    process.exitCode = 1;
  }
} else {
  console.log('Tip: add --send to email this quote through Brevo (requires BREVO_API_KEY).');
}
