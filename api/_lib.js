import crypto from 'node:crypto';
export const DEFAULT_ROOT = '120nLFmeMdZM8jHVy9GudrEtaGk1zUVs4';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(cmd) {
  if (!url || !token) throw new Error('Database Redis belum dihubungkan.');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}
export async function getRoot() {
  if (!url) return DEFAULT_ROOT;
  return (await redis(['GET', 'root'])) || DEFAULT_ROOT;
}
export const sign = (root, id) =>
  crypto.createHmac('sha256', process.env.ADMIN_PASSWORD || '').update(`${root}:${id}`).digest('hex');
export const getTitle = async () => (url ? await redis(['GET', 'title']) : null);
