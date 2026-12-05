import { useEffect, useRef, useState } from 'react';
import { cariPeserta, norm } from '../lib/api.js';

const AWAL = { status: 'idle', hasil: [], pesan: 'Ketik minimal 3 huruf.' };

export default function SearchPanel({ onLihat, onUnduh, onReset, sibuk }) {
  const [kata, setKata] = useState('');
  const [state, setState] = useState(AWAL);
  const timer = useRef(null);
  const abort = useRef(null);

  async function cari(nilai) {
    clearTimeout(timer.current);
    abort.current?.abort();
    if (norm(nilai).length < 3) return setState(AWAL);
    const ctrl = new AbortController();
    abort.current = ctrl;
    setState({ status: 'loading', hasil: [], pesan: 'Mencari...' });
    try {
      const hasil = await cariPeserta(nilai.trim(), ctrl.signal);
      if (ctrl.signal.aborted) return;
      setState({
        status: 'done',
        hasil,
        pesan: hasil.length ? `${hasil.length} nama ditemukan. Pastikan namamu sesuai.` : '',
      });
    } catch (error) {
      if (ctrl.signal.aborted) return;
      setState({
        status: 'error',
        hasil: [],
        pesan: error instanceof Error ? error.message : 'Gagal terhubung ke server. Coba lagi beberapa saat.',
      });
    }
  }

  function ubah(e) {
    const nilai = e.target.value;
    setKata(nilai);
    onReset();
    clearTimeout(timer.current);
    abort.current?.abort();
    setState(AWAL);
    timer.current = setTimeout(() => cari(nilai), 450);
  }

  useEffect(() => () => {
    clearTimeout(timer.current);
    abort.current?.abort();
  }, []);

  return (
    <section className="glass">
      <h2>Cari Sertifikat Berdasarkan Nama</h2>
      <p className="d">Ketik nama lengkap sesuai pendaftaran peserta (minimal 3 huruf).</p>
      <form
        className="sr"
        onSubmit={(e) => {
          e.preventDefault();
          onReset();
          cari(kata);
        }}
      >
        <input
          type="search"
          value={kata}
          onChange={ubah}
          placeholder="Contoh: Aisyah Revina"
          aria-label="Nama lengkap"
          autoComplete="off"
        />
        <button type="submit" disabled={state.status === 'loading'}>
          Cari Sertifikat
        </button>
      </form>
      <p className="hint" aria-live="polite">{state.pesan}</p>

      {state.status === 'done' && !state.hasil.length && (
        <p className="empty">Nama tidak ditemukan. Periksa ejaan atau hubungi panitia.</p>
      )}

      {state.hasil.map((p) => (
        <div className="item" key={p.id}>
          <div className="who">
            <strong>{p.nama}</strong>
            <span className="badge">{p.kategori || 'Peserta'}</span>
          </div>
          <div className="aksi">
            <button className="alt" disabled={sibuk} onClick={() => onLihat(p)}>Lihat</button>
            <button disabled={sibuk} onClick={() => onUnduh(p)}>Unduh PDF</button>
          </div>
        </div>
      ))}
    </section>
  );
}
