import { put, list, del } from '@vercel/blob';
import { randomBytes } from 'node:crypto';
export const config = { api: { bodyParser: false } };
const TTL = 24 * 3600 * 1000;
const TYPES = { 'image/jpeg': 'jpg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'image/gif': 'gif' };
async function sweep() {
  const { blobs } = await list({ prefix: 'booth/', limit: 1000 });
  const old = blobs.filter(b => Date.now() - new Date(b.uploadedAt).getTime() > TTL).map(b => b.url);
  if (old.length) await del(old);
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim();
    const ext = TYPES[ct]; if (!ext) return res.status(400).json({ error: 'type' });
    const kind = String(req.query.kind || 'photo');
    if (!/^(photo|cut[0-9]|video|gif|story)$/.test(kind)) return res.status(400).json({ error: 'kind' });
    let sid = String(req.query.sid || '');
    if (sid && !/^\d{4}-\d{2}-\d{2}\/[a-z0-9]{20}$/.test(sid)) return res.status(400).json({ error: 'sid' });
    if (!sid) sid = new Date().toISOString().slice(0, 10) + '/' + randomBytes(15).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '').padEnd(20, '0').slice(0, 20);
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > 4400000) return res.status(413).json({ error: 'too large' }); chunks.push(c); }
    const buf = Buffer.concat(chunks);
    if (buf.length < 500) return res.status(400).json({ error: 'empty' });
    if (ext === 'jpg' && (buf[0] !== 0xff || buf[1] !== 0xd8)) return res.status(400).json({ error: 'jpeg only' });
    if (ext === 'gif' && buf.slice(0, 4).toString() !== 'GIF8') return res.status(400).json({ error: 'gif only' });
    const blob = await put(`booth/${sid}/${kind}.${ext}`, buf, { access: 'public', contentType: ct, addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 3600 });
    if (kind === 'photo') sweep().catch(() => {});
    res.status(200).json({ url: blob.url, sid });
  } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
}
