import { createHmac, timingSafeEqual } from 'node:crypto';
export default function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const tok = process.env.ADMIN_TOKEN, secret = process.env.LICENSE_SECRET;
  if (req.method !== 'POST' || !tok || !secret) return res.status(404).end();
  const given = String(req.headers.authorization || '').replace(/^Bearer /, '');
  const a = Buffer.from(given), b = Buffer.from(tok);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return res.status(401).json({ error: 'unauthorized' });
  const { plan, name, days } = req.body || {};
  if (!['sub', 'once', 'event'].includes(plan) || !name || String(name).length > 40) return res.status(400).json({ error: 'bad input' });
  const p = { plan, name: String(name), iat: new Date().toISOString().slice(0, 10) };
  if (plan !== 'once') { const d = Math.min(Math.max(parseInt(days, 10) || (plan === 'sub' ? 31 : 3), 1), 400); p.exp = new Date(Date.now() + d * 864e5).toISOString(); }
  const body = Buffer.from(JSON.stringify(p)).toString('base64url');
  const sig = createHmac('sha256', secret).update(`HJ1.${body}`).digest('base64url');
  res.status(200).json({ key: `HJ1.${body}.${sig}`, plan: p.plan, exp: p.exp || '' });
}
