import { json, requireAuth, ua } from './_lib.js';
export default async function handler(req, res) {
  if (!requireAuth(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const a = b.action;
  if (a === 'token') {
    const r = await ua('/upload/token', { method: 'POST', body: { file_name: b.name, file_size: b.size } });
    if (r.status !== 200) return json(res, r.status, r.data);
    return json(res, 200, r.data);
  }
  if (a === 'mp-create') {
    const r = await ua('/upload/multipart/create', { method: 'POST', body: { file_name: b.name, file_size: b.size } });
    if (r.status !== 200) return json(res, r.status, r.data);
    return json(res, 200, r.data);
  }
  if (a === 'mp-sign') {
    const r = await ua('/upload/multipart/sign-part', { method: 'POST', body: { node_id: b.node_id, object_key: b.object_key, upload_id: b.upload_id, part_number: b.part_number, size: b.size } });
    if (r.status !== 200) return json(res, r.status, r.data);
    return json(res, 200, r.data);
  }
  if (a === 'mp-complete') {
    const r = await ua('/upload/multipart/complete', { method: 'POST', body: { node_id: b.node_id, object_key: b.object_key, upload_id: b.upload_id, parts: b.parts } });
    return json(res, r.status, r.data);
  }
  if (a === 'confirm') {
    const r = await ua('/upload/confirm', { method: 'POST', body: {
      object_key: b.object_key, public_uuid: b.public_uuid, node_id: b.node_id,
      original_name: b.name, size_bytes: b.size } });
    if (r.status !== 200) return json(res, r.status, r.data);
    return json(res, 200, { file: r.data.data });
  }
  json(res, 400, { error: 'action' });
}
