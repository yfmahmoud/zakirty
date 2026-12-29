import { ua } from './_lib.js';
export default async function handler(req, res) {
  const id = (req.query && req.query.id) || '';
  if (!/^[0-9a-f-]{20,40}$/i.test(id)) { res.statusCode = 400; return res.end('bad id'); }
  const r = await ua('/files/' + id);
  const page = r.status === 200 && r.data && r.data.data && r.data.data.download_page_url;
  res.statusCode = page ? 302 : 404;
  res.setHeader('location', page || 'https://upload.am/');
  res.end();
}
