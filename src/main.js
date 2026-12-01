import { Game } from './game/Game.js';
import { initI18n, t } from './shared/i18n.js';

initI18n();

let fatalShown = false;

function showFatal(error) {
  if (fatalShown) return;
  fatalShown = true;
  console.error(error);
  const box = document.getElementById('fatal-error');
  const text = document.getElementById('fatal-error-text');
  if (text) {
    text.textContent = error?.stack ?? (error?.message ?? String(error));
  }
  if (box) box.classList.remove('hidden');
}

window.addEventListener('error', (event) => {
  showFatal(event.error ?? event.message ?? t('common.unknownError'));
});

window.addEventListener('unhandledrejection', (event) => {
  showFatal(event.reason ?? t('common.unhandledRejection'));
});

try {
  const game = new Game();
  // Exposed for debugging from DevTools (F12 / --dev).
  window.voxelGame = game;
} catch (error) {
  showFatal(error);
}
