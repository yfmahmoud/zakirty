import { json, requireAuth, ua } from './_lib.js';
export default async function handler(req, res) {
  if (!requireAuth(req, res)) return;
  const [me, list] = await Promise.all([ua('/me'), ua('/files?limit=100')]);
  if (list.status !== 200) return json(res, 502, { error: 'upstream', status: list.status });
  const lim = (me.data && me.data.entitlements && me.data.entitlements.limits) || [];
  const st = lim.find(x => x.key === 'storage') || {};
  const files = (list.data.data || []).map(f => ({
    id: f.uuid, name: f.name, size: f.size_bytes, created: f.created_at,
    type: f.extension, page: f.download_page_url, thumb: f.has_thumbnail ? true : false,
  }));
  json(res, 200, {
    files,
    used: st.used || 0,
    total: st.max || 26843545600,
    maxFile: 5368709120,
    page: (list.data.meta || {}).current_page || 1,
    last: (list.data.meta || {}).last_page || 1,
  });
}
