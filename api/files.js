import { getRoot, getTitle, sign } from './_lib.js';

export default async function handler(req, res) {
  try {
    if (!process.env.GOOGLE_API_KEY || !process.env.ADMIN_PASSWORD)
      return res.status(500).json({ error: 'GOOGLE_API_KEY atau ADMIN_PASSWORD belum diisi di Vercel.' });
    const root = await getRoot();
    const id = String(req.query.id || root);
    // hanya folder di dalam folder utama yang boleh dibuka
    if (id !== root && req.query.sig !== sign(root, id))
      return res.status(403).json({ error: 'Folder tidak bisa dibuka. Muat ulang halaman.' });
    if (!/^[\w-]+$/.test(id)) return res.status(400).json({ error: 'ID tidak valid.' });

    let files = [], pageToken = '';
    do {
      const q = new URLSearchParams({
        q: `'${id}' in parents and trashed=false`,
        fields: 'nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink)',
        orderBy: 'folder,name_natural', pageSize: '1000',
        supportsAllDrives: 'true', includeItemsFromAllDrives: 'true',
        key: process.env.GOOGLE_API_KEY, pageToken
      });
      const r = await fetch(`https://www.googleapis.com/drive/v3/files?${q}`);
      const d = await r.json();
      if (!r.ok) return res.status(502).json({ error: d.error?.message || 'Google Drive menolak permintaan.' });
      files.push(...d.files);
      pageToken = d.nextPageToken || '';
    } while (pageToken);

    for (const f of files)
      if (f.mimeType === 'application/vnd.google-apps.folder') f.sig = sign(root, f.id);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ files, folder: id, title: await getTitle() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
