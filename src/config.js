const env = import.meta.env;

export const CONFIG = {
  apiUrl: (env.VITE_API_URL || '').trim(),
  autoGenerate: env.VITE_AUTO_GENERATE !== 'false',
  eventName: 'NEXTAR VII',
  eventTitle: 'Workshop Editing',
  tema: '“Dakwah Kreatif di Era Digital: Mengemas Nilai Al-Qur’an melalui Editing”',
  tanggal: env.VITE_TANGGAL || 'Malang, 28 November 2026',
  penandatangan: env.VITE_PENANDATANGAN || 'Nama Ketua Panitia',
  jabatan: env.VITE_JABATAN || 'Ketua Pelaksana NEXTAR VII',
  email: env.VITE_EMAIL || 'htq.uin.maliki.malang@gmail.com',
  instagram: [
    { nama: '@htquinmaliki', url: 'https://instagram.com/htquinmaliki' },
    { nama: '@ruangtumbuh_htq', url: 'https://instagram.com/ruangtumbuh_htq' },
  ],
};
