/**
 * NEXTAR VII - Backend sertifikat (Google Apps Script)
 *
 * Google Sheet, tab "Peserta", header di baris 1:
 *   A: Nama | B: Kategori | C: File (opsional: link atau ID file Drive)
 *
 * Folder Drive (opsional): isi file PDF/PNG/JPG dengan nama file = nama peserta.
 *
 * Project Settings > Script properties:
 *   SHEET_ID  = ID spreadsheet
 *   FOLDER_ID = ID folder sertifikat
 *
 * Endpoint:
 *   ?q=nama                          -> daftar nama yang cocok (maks 10)
 *   ?action=file&id=<baris>&nama=... -> isi file sertifikat (base64)
 *
 * File di Drive TIDAK perlu dibagikan publik.
 */
const SHEET_NAME = 'Peserta';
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

function rows_() {
  const id = prop_('SHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME).getDataRange().getValues();
}

/** Peta {kunciNama: fileId} dari folder, disimpan di cache 5 menit */
function indeksFolder_() {
  const folderId = prop_('FOLDER_ID');
  if (!folderId) return {};
  const cache = CacheService.getScriptCache();
  const simpanan = cache.get('idx_' + folderId);
  if (simpanan) return JSON.parse(simpanan);

  const peta = {};
  const files = DriveApp.getFolderById(folderId).getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (TIPE.indexOf(f.getMimeType()) === -1) continue;
    peta['k_' + kunci_(f.getName())] = f.getId();
  }
  try { cache.put('idx_' + folderId, JSON.stringify(peta), 300); } catch (e) { /* terlalu besar untuk cache */ }
  return peta;
}

/** Kolom C didahulukan, kalau kosong cari di folder berdasarkan nama */
function fileId_(row, peta) {
  const manual = String(row[2] || '').match(/[-\w]{25,}/);
  return manual ? manual[0] : (peta['k_' + kunci_(row[0])] || '');
}

function cari_(q) {
  const hasil = [];
  if (q.length < MIN_CHAR) return { ok: true, results: hasil };
  const rows = rows_();
  const peta = indeksFolder_();
  for (let i = 1; i < rows.length && hasil.length < MAX_HASIL; i++) {
    const r = rows[i];
    if (!r[0] || norm_(r[0]).indexOf(q) === -1) continue;
    hasil.push({
      id: i + 1,
      nama: String(r[0]).trim(),
      kategori: String(r[1] || '').trim(),
      adaFile: Boolean(fileId_(r, peta))
    });
  }
  return { ok: true, results: hasil };
}

/** Hanya file milik peserta di Sheet yang bisa diambil (bukan sembarang ID Drive) */
function ambilFile_(baris, nama) {
  const row = rows_()[Number(baris) - 1];
  if (Number(baris) < 2 || !row || !nama || norm_(row[0]) !== norm_(nama)) {
    return { ok: false, error: 'Data peserta tidak cocok. Coba cari ulang.' };
  }
  const id = fileId_(row, indeksFolder_());
  if (!id) return { ok: false, error: 'Sertifikat belum tersedia.' };

  const file = DriveApp.getFileById(id);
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

/** Jalankan sekali dari editor: memberi izin akses dan mengecek pencocokan file */
function cekSetup() {
  CacheService.getScriptCache().remove('idx_' + prop_('FOLDER_ID'));
  const rows = rows_().slice(1).filter(function (r) { return r[0]; });
  const peta = indeksFolder_();
  const belum = rows.filter(function (r) { return !fileId_(r, peta); });
  console.log('Peserta: ' + rows.length + ', punya file: ' + (rows.length - belum.length));
  belum.forEach(function (r) { console.log('Belum ada file: ' + r[0]); });
}
