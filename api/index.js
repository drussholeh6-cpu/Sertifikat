import { downloadFile, searchFiles } from './drive.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  }

  try {
    const { action, q, id, nama } = req.query || {};
    if (action === 'file') {
      return res.status(200).json({ ok: true, ...(await downloadFile(id, nama)) });
    }
    return res.status(200).json({ ok: true, results: await searchFiles(q) });
  } catch (error) {
    console.error('Drive API error:', error);
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Server bermasalah. Hubungi panitia.',
    });
  }
}
