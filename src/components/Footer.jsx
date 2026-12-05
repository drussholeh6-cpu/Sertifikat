import { CONFIG } from '../config.js';

const IconIg = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r=".6" />
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);

export default function Footer() {
  return (
    <footer>
      <div className="l">
        {CONFIG.instagram.map((i) => (
          <a key={i.url} href={i.url} target="_blank" rel="noopener noreferrer">
            <IconIg />
            {i.nama}
          </a>
        ))}
        <a href={`mailto:${CONFIG.email}`}>
          <IconMail />
          {CONFIG.email}
        </a>
      </div>
      <small>&copy; NEXTAR VII &middot; Hai’ah Tahfizh Al-Qur’an UIN Maulana Malik Ibrahim Malang</small>
    </footer>
  );
}
