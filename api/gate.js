import { json, codeOk, makeCookie, authed } from './_lib.js';
const hits = new Map();
export default async function handler(req, res) {
  if (req.method === 'GET') return json(res, 200, { unlocked: authed(req) });
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  const ip = (req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  const now = Date.now();
  const h = hits.get(ip) || { n: 0, t: now };
  if (now - h.t > 600000) { h.n = 0; h.t = now; }
  if (h.n >= 12) return json(res, 429, { error: 'too_many' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const code = (body && body.code) || '';
  if (!codeOk(code)) { h.n++; hits.set(ip, h); await new Promise(r => setTimeout(r, 400)); return json(res, 403, { error: 'bad_code' }); }
  hits.delete(ip);
  res.setHeader('set-cookie', makeCookie());
  return json(res, 200, { ok: true });
}
