import { json, requireAuth, ua } from './_lib.js';
export default async function handler(req, res) {
  if (!requireAuth(req, res)) return;
  const id = (req.query && req.query.id) || '';
  if (!/^[0-9a-f-]{20,40}$/i.test(id)) return json(res, 400, { error: 'id' });
  if (req.method === 'DELETE') {
    const r = await ua('/files/' + id, { method: 'DELETE' });
    return json(res, r.status < 300 ? 200 : r.status, { ok: r.status < 300 });
  }
  if (req.method === 'GET') {
    const r = await ua('/files/' + id + '/download', { method: 'POST' });
    return json(res, r.status, r.data);
  }
  json(res, 405, { error: 'method' });
}
