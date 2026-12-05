import { CONFIG } from '../config.js';
import DATA from '../data/peserta.js';

export const norm = (s) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

async function panggil(params, signal) {
  const url = new URL(CONFIG.apiUrl, window.location.origin);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Gagal terhubung ke server.');
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Gagal memuat data.');
  return json;
}

export async function cariPeserta(kata, signal) {
  if (CONFIG.apiUrl) return (await panggil({ q: kata }, signal)).results;
  const k = norm(kata);
  return DATA.map(([nama, kategori], i) => ({ id: i + 2, nama, kategori, adaFile: false }))
    .filter((p) => norm(p.nama).includes(k))
    .slice(0, 10);
}

export async function ambilFileDrive(peserta) {
  const { mime, data } = await panggil({ action: 'file', id: peserta.id, nama: peserta.nama });
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}
