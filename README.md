# Pasang di Vercel
1. Google Cloud Console: buat project, aktifkan "Google Drive API", buat API key (batasi hanya untuk Drive API).
2. Upload isi folder ini ke repo GitHub, lalu Import di Vercel (Framework: Other).
3. Vercel > Storage (Marketplace): tambahkan Upstash Redis dan hubungkan ke project.
4. Settings > Environment Variables: GOOGLE_API_KEY dan ADMIN_PASSWORD (panjang dan unik).
5. Redeploy.

Folder Drive harus diatur "Siapa saja yang memiliki link".
