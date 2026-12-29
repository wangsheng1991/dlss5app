/**
 * Microsoft Clarity loader for dlss5.app (dedicated project "DLSS5 APP").
 *
 * The project ID is a public script identifier (not a secret) and can still be overridden via
 * VITE_CLARITY_PROJECT_ID at build time.
 */
type ClarityQueue = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: ClarityQueue;
  }
}

const SCRIPT_ID = 'microsoft-clarity-script';
const DEFAULT_CLARITY_PROJECT_ID = '100p5ijchb7';

function projectId() {
  const configured = (import.meta.env.VITE_CLARITY_PROJECT_ID || DEFAULT_CLARITY_PROJECT_ID).trim();
  return /^[A-Za-z0-9_-]{6,80}$/.test(configured) ? configured : '';
}

export function initClarity() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') return;
  const id = projectId();
  if (!id || document.getElementById(SCRIPT_ID)) return;

  const clarity: ClarityQueue = ((...args: unknown[]) => {
    clarity.q = clarity.q || [];
    clarity.q.push(args);
  }) as ClarityQueue;
  window.clarity = clarity;

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}
