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
  const msg = args.map((a) => (typeof a === 'string' ? a : (a as Error)?.message || '')).join(' ');
  if (
    msg.includes('InvalidKeyMapError') ||
    msg.includes('ApiNotActivatedMapError') ||
    msg.includes('DeletedKeyMapError') ||
    msg.includes('OverQuotaMapError')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-auth-failure', { detail: { reason: 'InvalidKeyMapError', message: msg } }));
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

