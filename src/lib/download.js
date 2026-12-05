const namaFile = (nama, ext) => `Sertifikat-NEXTAR-VII-${nama.replace(/[^\w]+/g, '_')}.${ext}`;

function simpan(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Unduh file apa adanya (PDF/PNG/JPG) */
export function unduhAsli(blob, nama) {
  const ext = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg' }[blob.type];
  simpan(blob, namaFile(nama, ext));
}

/** Unduh sebagai PDF; gambar dibungkus menjadi PDF seukuran gambarnya */
export async function unduhPdf(blob, nama) {
  if (blob.type === 'application/pdf') return unduhAsli(blob, nama);
  const { jsPDF } = await import('jspdf');
  const img = await createImageBitmap(blob);
  const cv = document.createElement('canvas');
  cv.width = img.width;
  cv.height = img.height;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.drawImage(img, 0, 0);
  const pdf = new jsPDF({
    orientation: img.width >= img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height],
  });
  pdf.addImage(cv.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, img.width, img.height);
  pdf.save(namaFile(nama, 'pdf'));
}
