/**
 * NEXTAR VII - Backend pencarian peserta (Google Apps Script)
 *
 * Database : Google Sheet di Google Drive kamu.
 *   Sheet bernama "Peserta" dengan header di baris 1:
 *   A: Nama | B: Kategori
 *
 * Website memanggil:  <URL_WEB_APP>?q=nama
 * Server hanya mengirim nama yang cocok (maks 10), bukan seluruh daftar.
 */
const SHEET_ID   = 'ISI_ID_SPREADSHEET';   // ID ada di URL: docs.google.com/spreadsheets/d/<ID>/edit
const SHEET_NAME = 'Peserta';
const MIN_CHAR   = 3;
const MAX_HASIL  = 10;

function norm_(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function doGet(e) {
  const out = { ok: true, results: [] };
  try {
    const q = norm_(e && e.parameter && e.parameter.q);
    if (q.length >= MIN_CHAR) {
      const rows = SpreadsheetApp.openById(SHEET_ID)
        .getSheetByName(SHEET_NAME).getDataRange().getValues().slice(1);
      for (const r of rows) {
        if (!r[0]) continue;
        if (norm_(r[0]).indexOf(q) !== -1) {
          out.results.push({
            nama: String(r[0]).trim(),
            kategori: String(r[1] || '').trim()
          });
          if (out.results.length >= MAX_HASIL) break;
        }
      }
    }
  } catch (err) {
    out.ok = false;
    out.error = String(err);
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}
