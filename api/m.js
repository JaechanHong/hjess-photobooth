import { list } from '@vercel/blob';
export default async function handler(req, res) {
  const sid = String(req.query.s || '');
  if (!/^\d{4}-\d{2}-\d{2}\/[a-z0-9]{20}$/.test(sid)) return res.status(400).json({ error: 'bad id' });
  const { blobs } = await list({ prefix: `booth/${sid}/`, limit: 20 });
  res.setHeader('cache-control', 'no-store');
  res.status(200).json({ files: blobs.map(b => ({ name: b.pathname.split('/').pop(), url: b.url, size: b.size })) });
}
