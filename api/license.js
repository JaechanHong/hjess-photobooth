import { createHmac, timingSafeEqual } from 'node:crypto';
export function verifyKey(key, secret) {
  try {
    const [pre, body, sig] = String(key || '').split('.');
    if (pre !== 'HJ1' || !body || !sig || !secret) return null;
    const exp = createHmac('sha256', secret).update(`HJ1.${body}`).digest('base64url');
    const a = Buffer.from(sig), b = Buffer.from(exp);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (p.exp && Date.parse(p.exp) < Date.now()) return null;
    return p;
  } catch { return null; }
}
export default function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const enforce = process.env.LICENSE_ENFORCE === '1';
  const p = verifyKey(req.query.key, process.env.LICENSE_SECRET);
  res.status(200).json({ enforce, valid: !!p, plan: p?.plan, name: p?.name, exp: p?.exp || '' });
}
