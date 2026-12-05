# Sertifikat NEXTAR VII (React + Vite)

Butuh Node.js 22.13 atau lebih baru.

## 1. Siapkan Google Drive
1. Buat folder Drive, lalu upload sertifikat PDF/PNG/JPG. **Nama file = nama peserta**, contoh
   `Aisyah Revina Putri.pdf` atau `Sertifikat - Aisyah Revina Putri.pdf`.
2. File yang ingin dicari harus berada langsung di folder tersebut, bukan di subfolder.

File dan folder **tidak perlu** dibagikan publik.

## 2. Deploy langsung ke Vercel (tanpa Apps Script)
1. Di Google Cloud Console, pilih/buat project dan aktifkan **Google Drive API**.
2. Buat **Service Account**, buat key JSON, lalu bagikan folder sertifikat ke alamat email service account sebagai **Viewer**. Folder dan file tetap privat untuk publik.
3. Import repository ini ke Vercel. Di **Settings > Environment Variables**, tambahkan:
   - `GOOGLE_SERVICE_ACCOUNT_JSON`: seluruh isi file key JSON service account.
   - `DRIVE_FOLDER_ID`: ID folder sertifikat dari URL Drive.
   - `VITE_API_URL`: `/api`
4. Deploy atau redeploy. Vercel menjalankan endpoint server-side di `api/index.js`; kredensial Google tidak dikirim ke browser.

Tidak perlu membuat OAuth Client, redirect URI, atau menyimpan refresh token. Endpoint hanya membaca folder yang dibagikan ke service account. Jangan pernah menggunakan awalan `VITE_` untuk kredensial rahasia.

Untuk uji lokal dengan endpoint Vercel, gunakan `vercel dev`. `npm run dev` menjalankan Vite saja; tanpa `VITE_API_URL` website memakai data demo.

## Alternatif: Apps Script
1. Buka https://script.google.com, buat project, tempel isi `apps-script/Code.gs`.
2. Project Settings (ikon gerigi) > Script properties, tambahkan:
   - `FOLDER_ID` : bagian `<ID>` dari `drive.google.com/drive/folders/<ID>`
3. Pilih fungsi `cekSetup` > Run > izinkan akses. Log menunjukkan jumlah dan nama file yang terbaca.
4. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
5. Salin URL yang berakhiran `/exec`.

Kalau `Code.gs` diubah: Deploy > Manage deployments > Edit > Version: **New version**.
File baru di folder terbaca paling lambat 5 menit (atau jalankan `cekSetup`).

## 3. Coba di komputer (Apps Script atau demo)
    npm install
    npm run dev
Untuk mode Apps Script, isi `VITE_API_URL` di file `.env` dengan URL `/exec` tadi, lalu jalankan ulang.
Kalau kosong, website berjalan dalam mode demo (data bawaan, sertifikat otomatis).

## 4. Deploy alternatif (Netlify / Apps Script)
**Netlify lewat GitHub**
1. Upload isi folder ini ke repository GitHub (`.env` otomatis tidak ikut).
2. Import repository di Netlify.
3. Tambahkan `VITE_API_URL` dengan URL Web App Apps Script.
4. Deploy.

**Netlify tanpa GitHub**
1. Isi `.env`, lalu `npm install && npm run build`.
2. Seret folder `dist` ke https://app.netlify.com/drop

Setiap kali nilai env diubah, build/deploy ulang.

## Sebelum dibagikan ke peserta
- [ ] Ganti `VITE_PENANDATANGAN` (masih "Nama Ketua Panitia").
- [ ] Pastikan `VITE_EMAIL` benar.
- [ ] Set `VITE_AUTO_GENERATE=false` agar hanya sertifikat dari Drive yang digunakan.
- [ ] Coba Lihat dan Unduh dari HP.

## Catatan privasi
Tanpa login, siapa pun yang mengetahui nama peserta bisa melihat dan mengunduh sertifikatnya.
Jangan menaruh data sensitif (NIM, nomor HP) di sertifikat.
