import crypto from 'node:crypto';
const BASE = 'https://upload.am/api/v1';
export function json(res, code, obj) {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
}
export async function ua(path, { method = 'GET', body } = {}) {
  const r = await fetch(BASE + path, {
    method,
    headers: { authorization: 'Bearer ' + process.env.UA_TOKEN, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  let data; try { data = t ? JSON.parse(t) : {}; } catch { data = { raw: t }; }
  return { status: r.status, data };
}
function sign(v) {
  return crypto.createHmac('sha256', process.env.GATE_SECRET || 'dev').update(v).digest('base64url');
}
export function makeCookie() {
  const v = 'ok';
  return 'zk=' + v + '.' + sign(v) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000';
}
export function authed(req) {
  const raw = req.headers.cookie || '';
  const m = raw.match(/(?:^|;\s*)zk=([^;]+)/);
  if (!m) return false;
  const [v, s] = m[1].split('.');
  if (!v || !s) return false;
  const exp = sign(v);
  if (s.length !== exp.length) return false;
  return crypto.timingSafeEqual(Buffer.from(s), Buffer.from(exp));
}
export function requireAuth(req, res) {
  if (authed(req)) return true;
  json(res, 401, { error: 'locked' });
  return false;
}
export function codeOk(code) {
  const want = process.env.GATE_CODE || '';
  if (!want || !code) return false;
  const a = Buffer.from(String(code)), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
