// Dirender dengan pdf.js karena banyak browser HP tidak bisa menampilkan PDF di dalam halaman
import { useEffect, useRef, useState } from 'react';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

export default function PdfPreview({ blob }) {
  const box = useRef(null);
  const [status, setStatus] = useState('Memuat pratinjau...');

  useEffect(() => {
    let batal = false;
    let task;
    const el = box.current;
    el.replaceChildren();
    setStatus('Memuat pratinjau...');

    (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const data = await blob.arrayBuffer();
      if (batal) return;
      task = pdfjs.getDocument({ data });
      const pdf = await task.promise;
      for (let n = 1; n <= pdf.numPages && !batal; n++) {
        const page = await pdf.getPage(n);
        const dasar = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: 1600 / dasar.width });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        if (!batal) el.appendChild(canvas);
      }
      if (!batal) setStatus('');
    })().catch(() => {
      if (!batal) setStatus('Pratinjau tidak bisa ditampilkan. Silakan langsung unduh.');
    });

    return () => {
      batal = true;
      task?.destroy();
    };
  }, [blob]);

  return (
    <>
      {status && <p className="empty">{status}</p>}
      <div className="pratinjau" ref={box} />
    </>
  );
}
