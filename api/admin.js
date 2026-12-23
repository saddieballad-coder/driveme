import crypto from 'node:crypto';
import { redis } from './_lib.js';
const hash = s => crypto.createHash('sha256').update(String(s)).digest();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { password, link, title } = req.body || {};
    const real = process.env.ADMIN_PASSWORD;
    if (!real || !crypto.timingSafeEqual(hash(password), hash(real))) {
      await new Promise(r => setTimeout(r, 1500));
      return res.status(401).json({ error: 'Kata sandi salah.' });
    }
    if (req.body.check) return res.json({ ok: true });
    const name = String(title || '').trim().slice(0, 60);
    const m = String(link || '').match(/^https:\/\/drive\.google\.com\/.*(?:folders\/|[?&]id=)([\w-]{10,})/);
    if (link && !m) return res.status(400).json({ error: 'Tempel link folder drive.google.com (bukan link pendek).' });
    if (!name && !m) return res.status(400).json({ error: 'Isi nama baru atau link folder.' });
    if (name) await redis(['SET', 'title', name]);
    if (m) await redis(['SET', 'root', m[1]]);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
