import crypto from 'node:crypto';
import { getRoot, sign } from './_lib.js';
const hash = s => crypto.createHash('sha256').update(String(s)).digest();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { password, name, type, data, id, sig, remove } = req.body || {};
    const { ADMIN_PASSWORD: real, SCRIPT_URL, SCRIPT_SECRET } = process.env;
    if (!real || !crypto.timingSafeEqual(hash(password), hash(real))) {
      await new Promise(r => setTimeout(r, 1500));
      return res.status(401).json({ error: 'Kata sandi salah.' });
    }
    if (real.length < 8) return res.status(403).json({ error: 'Upload dimatikan: ADMIN_PASSWORD minimal 8 karakter.' });
    if (!SCRIPT_URL || !SCRIPT_SECRET) return res.status(500).json({ error: 'SCRIPT_URL atau SCRIPT_SECRET belum diisi.' });
    if (!remove && (!name || !data)) return res.status(400).json({ error: 'Pilih file dulu.' });
    const root = await getRoot();
    const folder = id || root;
    if (folder !== root && sig !== sign(root, folder)) return res.status(403).json({ error: 'Folder tidak valid. Muat ulang halaman.' });
    const r = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify({ secret: SCRIPT_SECRET, folder, name, type, data, remove }) });
    const d = await r.json().catch(() => ({ error: 'Apps Script tidak merespons dengan benar. Cek pengaturan deploy.' }));
    if (!d.ok) return res.status(502).json({ error: d.error });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
