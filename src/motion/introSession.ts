const SESSION_KEY = 'pbp_intro_seen';

export function shouldPlayIntro(reducedMotion: boolean): boolean {
  if (reducedMotion || typeof window === 'undefined') {
    return false;
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export function markIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted contexts
  }
}
