/**
 * NEXTAR VII - Backend sertifikat (Google Apps Script)
 *
 * Folder Drive berisi sertifikat PDF/PNG/JPG. Nama file dipakai sebagai nama peserta,
 * contoh: "Aisyah Revina Putri.pdf" atau "Sertifikat - Aisyah Revina Putri.pdf".
 *
 * Project Settings > Script properties:
 *   FOLDER_ID = ID folder sertifikat
 *
 * Endpoint:
 *   ?q=nama                        -> daftar file yang cocok (maks 10)
 *   ?action=file&id=<fileId>&nama=... -> isi file sertifikat (base64)
 *
 * File di Drive TIDAK perlu dibagikan publik.
 */
const MIN_CHAR = 3;
const MAX_HASIL = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const TIPE = ['application/pdf', 'image/png', 'image/jpeg',
  'application/vnd.google-apps.presentation', 'application/vnd.google-apps.document'];

function prop_(k) {
  return String(PropertiesService.getScriptProperties().getProperty(k) || '').trim();
}

function norm_(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Kunci pencocokan nama file: "Sertifikat - Sa'ad.pdf" -> "saad" */
function kunci_(s) {
  return String(s || '').toLowerCase()
    .replace(/\.(pdf|png|jpe?g)$/, '')
    .replace(/^\s*(e-?)?(sertifikat|certificate)([\s_-]+nextar([\s_-]+vii)?)?[\s_-]+/, '')
    .replace(/[^a-z0-9]/g, '');
}

function namaSertifikat_(s) {
  return String(s || '')
    .replace(/\.(pdf|png|jpe?g)$/i, '')
    .replace(/^\s*(e-?)?(sertifikat|certificate)([\s_-]+nextar([\s_-]+vii)?)?[\s_-]+(?:[-_]\s*)?/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Peta {kunciNama: {id, nama}} dari folder, disimpan di cache 5 menit */
function indeksFolder_() {
  const folderId = prop_('FOLDER_ID');
  if (!folderId) throw new Error('FOLDER_ID belum diatur di Script Properties.');
  const cache = CacheService.getScriptCache();
  const simpanan = cache.get('idx_' + folderId);
  if (simpanan) return JSON.parse(simpanan);

  const peta = {};
  const files = DriveApp.getFolderById(folderId).getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (TIPE.indexOf(f.getMimeType()) === -1) continue;
    const nama = namaSertifikat_(f.getName());
    const kunci = kunci_(nama);
    if (!kunci) continue;
    peta['k_' + kunci] = { id: f.getId(), nama: nama };
  }
  try { cache.put('idx_' + folderId, JSON.stringify(peta), 300); } catch (e) { /* terlalu besar untuk cache */ }
  return peta;
}

function cari_(q) {
  const hasil = [];
  if (q.length < MIN_CHAR) return { ok: true, results: hasil };
  const peta = indeksFolder_();
  const files = Object.keys(peta)
    .map(function (k) { return peta[k]; })
    .filter(function (f) { return norm_(f.nama).indexOf(q) !== -1; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  for (let i = 0; i < files.length && hasil.length < MAX_HASIL; i++) {
    const f = files[i];
    hasil.push({
      id: f.id,
      nama: f.nama,
      kategori: '',
      adaFile: true
    });
  }
  return { ok: true, results: hasil };
}

/** Hanya file yang berada langsung di folder sertifikat yang bisa diambil */
function ambilFile_(id, nama) {
  const folderId = prop_('FOLDER_ID');
  if (!folderId) throw new Error('FOLDER_ID belum diatur di Script Properties.');
  if (!id || !nama) {
    return { ok: false, error: 'Data peserta tidak cocok. Coba cari ulang.' };
  }
  const file = DriveApp.getFileById(id);
  const parents = file.getParents();
  let dalamFolder = false;
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) {
      dalamFolder = true;
      break;
    }
  }
  if (!dalamFolder || norm_(namaSertifikat_(file.getName())) !== norm_(nama)) {
    return { ok: false, error: 'Data peserta tidak cocok. Coba cari ulang.' };
  }
  if (TIPE.indexOf(file.getMimeType()) === -1) {
    return { ok: false, error: 'Format file tidak didukung.' };
  }
  const blob = file.getMimeType().indexOf('application/vnd.google-apps') === 0
    ? file.getAs('application/pdf')
    : file.getBlob();
  const mime = blob.getContentType();
  if (TIPE.indexOf(mime) === -1) return { ok: false, error: 'Format file tidak didukung.' };
  const bytes = blob.getBytes();
  if (bytes.length > MAX_BYTES) return { ok: false, error: 'File terlalu besar (maks 10 MB).' };
  return { ok: true, mime: mime, data: Utilities.base64Encode(bytes) };
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  let out;
  try {
    out = p.action === 'file' ? ambilFile_(p.id, p.nama) : cari_(norm_(p.q));
  } catch (err) {
    console.error(err);
    out = { ok: false, error: 'Server bermasalah. Hubungi panitia.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Jalankan sekali dari editor untuk memberi izin akses dan menghitung file yang terbaca */
function cekSetup() {
  CacheService.getScriptCache().remove('idx_' + prop_('FOLDER_ID'));
  const peta = indeksFolder_();
  const files = Object.keys(peta).map(function (k) { return peta[k]; });
  console.log('Sertifikat terindeks: ' + files.length);
  files.forEach(function (f) { console.log('Sertifikat: ' + f.nama); });
}
