import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export default function handler(req, res) {
  const src = fs.readFileSync(require.resolve('qrcode-generator/dist/qrcode.js'), 'utf8');
  res.setHeader('content-type', 'application/javascript; charset=utf-8');
  res.setHeader('cache-control', 'public, max-age=86400');
  res.status(200).send(src);
}
