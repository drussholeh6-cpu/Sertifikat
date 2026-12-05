// Sertifikat otomatis (desain sama dengan versi awal)
import { CONFIG } from '../config.js';

const asset = (f) => import.meta.env.BASE_URL + f;

const loadImg = (src) =>
  new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fit(ctx, text, maxW, font, size) {
  ctx.font = `${size}px ${font}`;
  while (ctx.measureText(text).width > maxW && size > 40) {
    size -= 2;
    ctx.font = `${size}px ${font}`;
  }
  return size;
}

export async function buatSertifikat(p) {
  const cv = document.createElement('canvas');
  cv.width = 1754;
  cv.height = 1240;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, cx = W / 2;

  await Promise.all([
    document.fonts.load("90px 'Great Vibes'"),
    document.fonts.load("900 90px 'Playfair Display'"),
    document.fonts.load('600 30px Poppins'),
  ]).catch(() => {});
  const [lh, ln] = await Promise.all([loadImg(asset('logo-htq.png')), loadImg(asset('logo-nextar.png'))]);

  // latar
  let g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#f4f8fd');
  g.addColorStop(1, '#dce8f6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // pita atas/bawah dan bingkai
  g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#2f4864');
  g.addColorStop(1, '#6b8bb3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 46);
  ctx.fillRect(0, H - 46, W, 46);
  ctx.strokeStyle = '#c9b46a';
  ctx.lineWidth = 4;
  ctx.strokeRect(80, 86, W - 160, H - 172);
  ctx.strokeStyle = '#2f4864';
  ctx.lineWidth = 2;
  ctx.strokeRect(96, 102, W - 192, H - 204);
  // pil logo
  const pw = 780, ph = 120, px = cx - pw / 2, py = 125, ls = 92;
  g = ctx.createLinearGradient(0, py, 0, py + ph);
  g.addColorStop(0, '#f6f8ff');
  g.addColorStop(1, '#d9eefd');
  rr(ctx, px, py, pw, ph, 60);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#0e3a6b';
  ctx.lineWidth = 3;
  ctx.stroke();
  [[lh, px + 26], [ln, px + 26 + ls + 12]].forEach(([im, x]) => {
    if (!im) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + ls / 2, py + ph / 2, ls / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(im, x, py + (ph - ls) / 2, ls, ls);
    ctx.restore();
  });
  const tx = px + 26 + ls * 2 + 34;
  ctx.fillStyle = '#a9bfd8';
  ctx.fillRect(tx - 14, py + 26, 5, ph - 52);

  const tulis = (text, x, y, font, color) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };
  ctx.textAlign = 'left';
  tulis('HAI’AH TAHFIZH AL-QUR’AN', tx, py + 55, '600 30px Poppins,Arial', '#0b3a6b');
  tulis('UIN MAULANA MALIK IBRAHIM MALANG', tx, py + 90, '400 25px Poppins,Arial', '#0b3a6b');

  ctx.textAlign = 'center';
  tulis('SERTIFIKAT', cx, 400, "900 110px 'Playfair Display',serif", '#2f4864');
  tulis('Diberikan kepada', cx, 470, '500 30px Poppins,Arial', '#5a6b82');

  const Y = 640;
  const sz = fit(ctx, p.nama, W - 420, "'Great Vibes',cursive", 150);
  tulis(p.nama, cx, Y, `${sz}px 'Great Vibes',cursive`, '#2f4864');
  const wn = Math.min(ctx.measureText(p.nama).width + 100, W - 300);
  ctx.strokeStyle = '#c9b46a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - wn / 2, Y + 28);
  ctx.lineTo(cx + wn / 2, Y + 28);
  ctx.stroke();

  const peran = `sebagai Peserta${p.kategori ? ` (${p.kategori})` : ''} dalam kegiatan`;
  tulis(peran, cx, Y + 105, '500 30px Poppins,Arial', '#5a6b82');
  tulis(`${CONFIG.eventName} : ${CONFIG.eventTitle}`, cx, Y + 200, "900 66px 'Playfair Display',serif", '#1f2f45');
  tulis(CONFIG.tema, cx, Y + 255, 'italic 26px Poppins,Arial', '#5a6b82');

  // tanda tangan
  const sx = W - 400;
  tulis(CONFIG.tanggal, sx, H - 295, '400 26px Poppins,Arial', '#475569');
  tulis(CONFIG.penandatangan, sx, H - 210, '600 30px Poppins,Arial', '#1f2f45');
  ctx.strokeStyle = '#1f2f45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx - 190, H - 192);
  ctx.lineTo(sx + 190, H - 192);
  ctx.stroke();
  tulis(CONFIG.jabatan, sx, H - 158, '400 24px Poppins,Arial', '#475569');

  return new Promise((ok, gagal) =>
    cv.toBlob((b) => (b ? ok(b) : gagal(new Error('Gagal membuat sertifikat.'))), 'image/png')
  );
}
