const LANGKAH = [
  ['Masukkan Nama Lengkap', 'Ketik nama kamu sendiri sesuai data pendaftaran.'],
  ['Periksa Nama Kamu', 'Pastikan nama di hasil pencarian sudah sesuai. Klik Lihat untuk pratinjau sertifikat.'],
  ['Unduh Langsung', 'Klik Unduh PDF untuk menyimpan e-certificate ke perangkatmu tanpa perlu login.'],
];

export default function Langkah() {
  return (
    <ol className="langkah">
      {LANGKAH.map(([judul, isi], i) => (
        <li key={judul}>
          <b>{i + 1}</b>
          <h3>{judul}</h3>
          <p>{isi}</p>
        </li>
      ))}
    </ol>
  );
}
