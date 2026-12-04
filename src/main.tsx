import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global Google Maps Platform auth failure and error tap to prevent unhandled script crashes
interface WindowWithGm extends Window {
  gm_authFailure?: () => void;
}

(window as unknown as WindowWithGm).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-auth-failure', { detail: { reason: 'gm_authFailure' } }));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => (typeof a === 'string' ? a : (a as Error)?.message || String(a))).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-auth-failure', { detail: { reason: 'quota_exceeded', message: msg } }));
  } else if (
    msg.includes('InvalidKeyMapError') ||
    msg.includes('ApiNotActivatedMapError') ||
    msg.includes('DeletedKeyMapError') ||
    msg.includes('RefererNotAllowedMapError') ||
    msg.includes('RequestDeniedMapError')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-auth-failure', { detail: { reason: 'InvalidKeyMapError', message: msg } }));
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

