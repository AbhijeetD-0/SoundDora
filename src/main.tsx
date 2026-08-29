import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent unhandled promise rejections or YouTube iframe postMessage errors from bubbling
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (e) => {
    e.preventDefault();
  });
  window.addEventListener('error', (e) => {
    if (e?.message && (e.message.includes('postMessage') || e.message.includes('WebSocket'))) {
      e.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
