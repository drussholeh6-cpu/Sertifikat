import { useRef, useState } from 'react';
import Header from './components/Header.jsx';
import SearchPanel from './components/SearchPanel.jsx';
import CertificatePanel from './components/CertificatePanel.jsx';
import Langkah from './components/Langkah.jsx';
import Footer from './components/Footer.jsx';
import { CONFIG } from './config.js';
import { ambilFileDrive } from './lib/api.js';
import { buatSertifikat } from './lib/certificate.js';
import { unduhPdf } from './lib/download.js';

export default function App() {
  const [aktif, setAktif] = useState(null); // { nama, blob }
  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const cache = useRef(new Map());
  const urutan = useRef(0); // abaikan hasil lama bila pencarian sudah berubah

  async function muat(p) {
    const key = `${p.id}|${p.nama}`;
    if (!cache.current.has(key)) {
      let blob;
      if (p.adaFile) blob = await ambilFileDrive(p);
      else if (CONFIG.autoGenerate) blob = await buatSertifikat(p);
      else throw new Error('Sertifikat belum tersedia. Hubungi panitia.');
      cache.current.set(key, blob);
    }
    return cache.current.get(key);
  }

  async function proses(p, unduh) {
    const no = ++urutan.current;
    setSibuk(true);
    setAktif(null);
    setPesan('Menyiapkan sertifikat...');
    try {
      const blob = await muat(p);
      if (no !== urutan.current) return;
      if (unduh) await unduhPdf(blob, p.nama);
      else setAktif({ nama: p.nama, blob });
      setPesan('');
    } catch (e) {
      if (no !== urutan.current) return;
      setPesan(e instanceof TypeError ? 'Gagal memuat sertifikat. Periksa koneksi lalu coba lagi.' : e.message);
    } finally {
      if (no === urutan.current) setSibuk(false);
    }
  }

  function reset() {
    urutan.current++;
    setAktif(null);
    setPesan('');
    setSibuk(false);
  }

  return (
    <>
      <Header />
      <main>
        <SearchPanel
          sibuk={sibuk}
          onReset={reset}
          onLihat={(p) => proses(p, false)}
          onUnduh={(p) => proses(p, true)}
        />
        {pesan && <section className="glass status" role="status">{pesan}</section>}
        {aktif && <CertificatePanel nama={aktif.nama} blob={aktif.blob} />}
        <Langkah />
      </main>
      <Footer />
    </>
  );
}
