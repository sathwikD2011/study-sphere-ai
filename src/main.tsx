import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

const RELOAD_GUARD_KEY = 'ss_last_auto_reload_ms';

function safeSingleReload(cooldownMs: number): void {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    if (Date.now() - last < cooldownMs) return;
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    return;
  }
  window.location.reload();
}

// Recover cleanly if a stale lazy-loaded chunk fails after a new build
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  safeSingleReload(60_000);
});

if ('serviceWorker' in navigator) {
  if (!import.meta.env.PROD) {
    // In dev/preview, remove any previously registered SW & workbox caches so stale bundles
    // never hijack Vite module requests or trigger reload storms.
    void navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((reg) => reg.unregister())))
      .catch(() => undefined);
    if ('caches' in window) {
      void caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => undefined);
    }
  } else {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloadingForSwUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloadingForSwUpdate) return;
      reloadingForSwUpdate = true;
      safeSingleReload(5 * 60_000);
    });

    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        const checkForUpdate = () => {
          if (navigator.onLine) {
            void registration.update().catch(() => undefined);
          }
        };
        window.setInterval(checkForUpdate, 60 * 60 * 1000);
      },
    });
  }
}

function showFatalBootFallback(errMsg: string): void {
  const root = document.getElementById('root');
  if (!root) return;
  const hasMountedApp =
    root.childElementCount > 0 && !root.querySelector('[data-boot-placeholder]');
  if (hasMountedApp) return;
  root.replaceChildren();

  const wrapper = document.createElement('div');
  wrapper.style.cssText =
    'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#070B16;color:#F1F5F9;font-family:system-ui,sans-serif;';

  const card = document.createElement('div');
  card.style.cssText =
    'max-width:440px;width:100%;border:1px solid #334155;background:#0F172A;border-radius:16px;padding:24px;';

  const title = document.createElement('h2');
  title.textContent = 'Study Sphere failed to start';
  title.style.cssText = 'margin:0 0 8px 0;font-size:18px;font-weight:700;';

  const desc = document.createElement('p');
  desc.textContent = errMsg || 'A script or cache error stopped the app from loading.';
  desc.style.cssText = 'margin:0 0 16px 0;font-size:13px;color:#CBD5E1;word-break:break-word;';

  const btn = document.createElement('button');
  btn.textContent = 'Clear Cache & Reload';
  btn.style.cssText =
    'padding:10px 16px;border-radius:10px;border:none;background:#4F46E5;color:#fff;font-weight:600;cursor:pointer;';
  btn.onclick = () => {
    try {
      window.sessionStorage.removeItem(RELOAD_GUARD_KEY);
    } catch {
      // Ignore storage access errors
    }
    const clean = async () => {
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch {
        // Ignore cleanup failures
      }
      window.location.reload();
    };
    void clean();
  };

  card.appendChild(title);
  card.appendChild(desc);
  card.appendChild(btn);
  wrapper.appendChild(card);
  root.appendChild(wrapper);
}

window.addEventListener('error', (event) => {
  showFatalBootFallback(event.message || String(event.error || 'Runtime error'));
});
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const msg = reason instanceof Error ? reason.message : String(reason || '');
  if (msg) showFatalBootFallback(msg);
});

try {
  createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
} catch (bootErr) {
  showFatalBootFallback(bootErr instanceof Error ? bootErr.message : String(bootErr));
}
