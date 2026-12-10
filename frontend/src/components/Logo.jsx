import { Link } from 'react-router-dom';

// Marca de PractiFP: birrete (la formación) y flecha que sube (el salto al trabajo).
// Es el mismo dibujo que public/favicon.svg; si cambias uno, cambia el otro.
export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="PractiFP, ir al inicio">
      <svg className="logo__marca" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect width="48" height="48" rx="11" fill="#0E5E5B" />
        <path d="M24 9 42 16.5 24 24 6 16.5Z" fill="#fff" />
        <path d="M13 19.6V26c0 3 5 5 11 5s11-2 11-5v-6.4L24 24Z" fill="#fff" />
        <path d="M39 17.5V25" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="39" cy="26" r="1.8" fill="#fff" />
        <path d="M9 41l12-7 6 4 10.5-8" fill="none" stroke="#F2B33D" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M41.5 27l-2.7 6.4-4.2-5.6Z" fill="#F2B33D" stroke="#F2B33D" strokeWidth="1" strokeLinejoin="round" />
      </svg>
      <span>Practi<b>FP</b></span>
    </Link>
  );
}
