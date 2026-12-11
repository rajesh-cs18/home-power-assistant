import { choosePower } from './decision.js';

const form = document.querySelector('#power');
const offlineStatus = document.querySelector('#offline');
const settings = document.querySelector('#settings');

function updateResult() {
  const [mode, detail, positions] = choosePower(Object.fromEntries(new FormData(form)));
  document.querySelector('#mode').textContent = mode;
  document.querySelector('#detail').textContent = detail;
  settings.hidden = !positions;
  if (positions) {
    ['upper', 'lower', 'cord'].forEach((id, index) => {
      document.getElementById(id).textContent = positions[index];
    });
  }
}

form.addEventListener('change', updateResult);
form.addEventListener('reset', () => setTimeout(updateResult, 0));
form.addEventListener('submit', event => event.preventDefault());
window.addEventListener('pageshow', updateResult);

async function prepareOffline() {
  try {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    offlineStatus.textContent = 'Ready for offline use';
  } catch {
    offlineStatus.textContent = 'Offline setup unavailable. Reopen online to retry.';
  }
}

prepareOffline();
