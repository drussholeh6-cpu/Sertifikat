import { useEffect, useRef, useState } from 'react';
import PdfPreview from './PdfPreview.jsx';
import { unduhAsli, unduhPdf } from '../lib/download.js';

export default function CertificatePanel({ nama, blob }) {
  const ref = useRef(null);
  const [url, setUrl] = useState('');
  const isPdf = blob.type === 'application/pdf';

  useEffect(() => {
    ref.current.scrollIntoView({ behavior: 'smooth' });
  }, [blob]);

  useEffect(() => {
    if (isPdf) return;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob, isPdf]);

  return (
    <section className="glass hasil" ref={ref}>
      <h2>Pratinjau Sertifikat</h2>
      <p className="d">{nama}</p>
      {isPdf ? (
        <PdfPreview blob={blob} />
      ) : (
        <div className="pratinjau">
          {url && <img src={url} alt={`Sertifikat ${nama}`} onLoad={() => ref.current.scrollIntoView({ behavior: 'smooth' })} />}
        </div>
      )}
      <div className="btns">
        <button onClick={() => unduhPdf(blob, nama).catch(() => alert('Gagal membuat PDF.'))}>
          Unduh PDF
        </button>
        {!isPdf && (
          <button className="alt" onClick={() => unduhAsli(blob, nama)}>
            Unduh {blob.type === 'image/jpeg' ? 'JPG' : 'PNG'}
          </button>
        )}
      </div>
    </section>
  );
}
