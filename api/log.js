export default function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const c = s => String(s ?? '').replace(/[\r\n]+/g, ' ').slice(0, 300);
  console.error('[client]', JSON.stringify({ v: c(b.v), k: c(b.k), m: c(b.m), at: c(b.at), ua: c(b.ua), vp: c(b.vp) }));
  res.status(204).end();
}
