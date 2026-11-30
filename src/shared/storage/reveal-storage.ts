const REVEAL_STORAGE_PREFIX = 'ss_revealed_';
const REVEAL_CHANGE_EVENT = 'ss-reveal-change';
const REVEALED_VALUE = '1';

function revealKey(slug: string): string {
  return `${REVEAL_STORAGE_PREFIX}${slug}`;
}

export function isResultRevealed(slug: string): boolean {
  try {
    return window.localStorage.getItem(revealKey(slug)) === REVEALED_VALUE;
  } catch {
    return false;
  }
}

/** Sin almacenamiento disponible el resultado se ve igual, solo que no se recuerda en la próxima visita. */
export function markResultRevealed(slug: string): void {
  try {
    window.localStorage.setItem(revealKey(slug), REVEALED_VALUE);
  } catch {
    // modo privado o cuota llena
  }
  window.dispatchEvent(new Event(REVEAL_CHANGE_EVENT));
}

export function subscribeToReveal(onChange: () => void): () => void {
  window.addEventListener(REVEAL_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(REVEAL_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}
