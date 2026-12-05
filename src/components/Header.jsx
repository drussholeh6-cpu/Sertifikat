import { CONFIG } from '../config.js';

export default function Header() {
  return (
    <header>
      <div className="logos">
        <img src={`${import.meta.env.BASE_URL}logo-htq.png`} alt="Logo HTQ" />
        <img src={`${import.meta.env.BASE_URL}logo-nextar.png`} alt="Logo NEXTAR" />
        <div className="t">
          HAI’AH TAHFIZH AL-QUR’AN<span>UIN MAULANA MALIK IBRAHIM MALANG</span>
        </div>
      </div>
      <h1>{CONFIG.eventName}</h1>
      <div className="sub">{CONFIG.eventTitle}</div>
      <p className="tema">{CONFIG.tema}</p>
      <div className="resmi">E-Certificate Resmi {CONFIG.eventName}</div>
    </header>
  );
}
