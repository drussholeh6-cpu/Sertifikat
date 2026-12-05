# Sertifikat NEXTAR VII (React + Vite + Google Apps Script)

Butuh Node.js 22.13 atau lebih baru.

## 1. Siapkan Google Drive
1. Buat Google Sheet, ganti nama tab menjadi `Peserta`, lalu impor `apps-script/peserta.csv`
   (File > Impor > Upload > "Ganti sheet saat ini"). Header: `Nama | Kategori | File`.
2. Buat folder Drive, upload sertifikat (PDF/PNG/JPG). **Nama file = nama peserta**, contoh
   `Aisyah Revina Putri.pdf` atau `Sertifikat - Aisyah Revina Putri.pdf`.
3. Kolom `File` boleh kosong. Isi link Drive hanya kalau nama filenya berbeda.

File dan folder **tidak perlu** dibagikan publik.

## 2. Pasang Apps Script
1. Buka https://script.google.com, buat project, tempel isi `apps-script/Code.gs`.
2. Project Settings (ikon gerigi) > Script properties, tambahkan:
   - `SHEET_ID` : bagian `<ID>` dari `docs.google.com/spreadsheets/d/<ID>/edit`
   - `FOLDER_ID` : bagian `<ID>` dari `drive.google.com/drive/folders/<ID>`
3. Pilih fungsi `cekSetup` > Run > izinkan akses. Log menunjukkan siapa yang belum punya file.
4. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
5. Salin URL yang berakhiran `/exec`.

Kalau `Code.gs` diubah: Deploy > Manage deployments > Edit > Version: **New version**.
File baru di folder terbaca paling lambat 5 menit (atau jalankan `cekSetup`).

## 3. Coba di komputer
    npm install
    npm run dev
Isi `VITE_API_URL` di file `.env` dengan URL `/exec` tadi, lalu jalankan ulang.
Kalau kosong, website berjalan dalam mode demo (data bawaan, sertifikat otomatis).

## 4. Deploy (pilih salah satu)
**Vercel / Netlify lewat GitHub**
1. Upload isi folder ini ke repository GitHub (`.env` otomatis tidak ikut).
2. Import repository di Vercel atau Netlify.
3. Tambahkan Environment Variables sesuai `.env.example`, minimal `VITE_API_URL`.
4. Deploy.

**Netlify tanpa GitHub**
1. Isi `.env`, lalu `npm install && npm run build`.
2. Seret folder `dist` ke https://app.netlify.com/drop

Setiap kali nilai env diubah, build/deploy ulang.

## Sebelum dibagikan ke peserta
- [ ] Ganti `VITE_PENANDATANGAN` (masih "Nama Ketua Panitia").
- [ ] Pastikan `VITE_EMAIL` benar.
- [ ] Kalau semua sertifikat dari Drive, set `VITE_AUTO_GENERATE=false`.
- [ ] Coba Lihat dan Unduh dari HP.

## Catatan privasi
Tanpa login, siapa pun yang mengetahui nama peserta bisa melihat dan mengunduh sertifikatnya.
Jangan menaruh data sensitif (NIM, nomor HP) di sertifikat.
