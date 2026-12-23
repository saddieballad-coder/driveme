const SECRET = 'GANTI_DENGAN_KODE_RAHASIA_ANDA';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return out({ error: 'SCRIPT_SECRET tidak cocok.' });
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.type || 'application/octet-stream', d.name);
    DriveApp.getFolderById(d.folder).createFile(blob);
    return out({ ok: true });
  } catch (err) {
    return out({ error: String(err) });
  }
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
