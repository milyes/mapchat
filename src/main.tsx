import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Early Google Maps auth / quota listener for clean vector fallback
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const msg = args.map((a) => String(a)).join(' ');
  if (
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('InvalidKeyMapError') ||
    msg.includes('ApiProjectMapError')
  ) {
    console.warn('Google Maps key/quota fallback triggered:', msg);
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return;
  }
  origConsoleError.apply(console, args);
};

// Register Service Worker for offline app shell & last viewed places
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((err) => {
      console.warn('Service worker registration skipped:', err);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
