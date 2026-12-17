import { list, del } from '@vercel/blob';
const TTL = 24 * 3600 * 1000;
export default async function handler(req, res) {
  const { blobs } = await list({ prefix: 'booth/', limit: 1000 });
  const old = blobs.filter(b => Date.now() - new Date(b.uploadedAt).getTime() > TTL).map(b => b.url);
  if (old.length) await del(old);
  res.status(200).json({ checked: blobs.length, deleted: old.length });
}
