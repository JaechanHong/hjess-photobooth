export default async function handler(req, res) {
  const u = String(req.query.u || '');
  let url; try { url = new URL(u); } catch { return res.status(400).send('bad url'); }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.public.blob.vercel-storage.com')) return res.status(400).send('bad host');
  const r = await fetch(url);
  if (!r.ok) return res.status(404).send('사진이 만료되었거나 없습니다');
  const buf = Buffer.from(await r.arrayBuffer());
  const ext = (url.pathname.match(/\.(jpg|mp4|webm|gif)$/) || [, 'jpg'])[1];
  const ct = { jpg: 'image/jpeg', mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif' }[ext];
  const base = (url.pathname.split('/').pop() || 'photo').replace(/\.[a-z0-9]+$/, '');
  res.setHeader('content-type', ct);
  res.setHeader('content-disposition', `attachment; filename="4cut_${base}.${ext}"`);
  res.status(200).send(buf);
}
