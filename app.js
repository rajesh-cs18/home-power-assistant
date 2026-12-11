import { choosePower, powerSettings } from './decision.js';
import { languages } from './languages.js';

const form = document.querySelector('#power');
const navLinks = document.querySelectorAll('.bottom-nav a');
const offlineStatus = document.querySelector('#offline');
const resultBanner = document.querySelector('#result-banner');
const resultIcon = document.querySelector('#result-icon');
const settingsSafety = document.querySelector('#settings-safety');
const resultDiagram = document.querySelector('#result-diagram');
const markerTip = document.querySelector('#marker-tip');
const setupImage = document.querySelector('.setup-image');
const photoControlStatus = document.querySelector('#active-photo-control');
const photoMarkers = setupImage.querySelectorAll('.photo-marker');
const languageSelect = document.querySelector('#language');
const languageKey = 'home-power-assistant.language';
const translatedElements = document.querySelectorAll('[data-text]');
const controls = ['upper', 'lower', 'cord'];
const configDiagrams = document.querySelector('#config-diagrams');
const configTemplate = document.querySelector('#config-template');
const translatedImages = document.querySelectorAll('img[data-alt]');

let language = 'en';
let offlineState = 'preparing';
let activePhotoControl;

function positionLabel(position, copy) {
  // Match the physical labels on the changeovers and charging socket.
  return position === 'unchanged' ? copy.unchanged : position;
}

function showPhotoControl(control) {
  activePhotoControl = control;
  for (const marker of photoMarkers) {
    marker.classList.toggle('is-highlighted', marker.dataset.control === control);
  }
  photoControlStatus.hidden = false;
  photoControlStatus.textContent = languages[language][control];
  setupImage.focus({ preventScroll: true });
  setupImage.scrollIntoView({ block: 'center' });
}

function buildDiagram(positions, copy, interactive = false) {
  const diagram = configTemplate.content.querySelector('.config-controls').cloneNode(true);
  diagram.querySelectorAll('li').forEach((control, index) => {
    const controlName = controls[index];
    control.querySelector('.config-label').textContent = copy[controlName];
    control.querySelector('strong').textContent = positionLabel(positions[index], copy);
    if (interactive) {
      const numberButton = document.createElement('button');
      numberButton.type = 'button';
      numberButton.className = 'control-number';
      numberButton.textContent = index + 1;
      numberButton.setAttribute('aria-label', `${index + 1}. ${copy.findOnPhoto} ${copy[controlName]}`);
      numberButton.addEventListener('click', () => showPhotoControl(controlName));
      control.prepend(numberButton);
    }
  });
  return diagram;
}

function updateDiagrams(copy) {
  const cards = Object.entries(powerSettings).map(([mode, positions]) => {
    const card = document.createElement('article');
    card.className = 'config-card';
    const heading = document.createElement('h4');
    heading.textContent = copy[mode];
    card.append(heading, buildDiagram(positions, copy));
    return card;
  });
  configDiagrams.replaceChildren(...cards);
}

function updateResult() {
  const [mode, positions] = choosePower(Object.fromEntries(new FormData(form)));
  const copy = languages[language];
  document.querySelector('#mode').textContent = copy[mode];
  document.querySelector('#detail').textContent = copy[mode + 'Detail'];
  resultBanner.dataset.mode = mode;
  resultIcon.toggleAttribute('hidden', !positions);
  if (positions) {
    resultIcon.querySelector('use').setAttribute('href', `#${mode}-icon`);
  }
  settingsSafety.hidden = !positions;
  resultDiagram.hidden = !positions;
  markerTip.hidden = !positions;
  if (positions) {
    const diagram = buildDiagram(positions, copy, true);
    diagram.classList.add('is-interactive');
    resultDiagram.replaceChildren(diagram);
  } else {
    resultDiagram.replaceChildren();
  }
}

function updateOfflineStatus() {
  offlineStatus.textContent = languages[language][offlineState];
}

function setLanguage(value) {
  language = Object.hasOwn(languages, value) ? value : 'en';
  const copy = languages[language];
  languageSelect.value = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
  document.title = copy.title;
  for (const element of translatedElements) {
    element.textContent = copy[element.dataset.text];
  }
  for (const image of translatedImages) {
    image.alt = copy[image.dataset.alt];
  }
  if (activePhotoControl) {
    photoControlStatus.textContent = copy[activePhotoControl];
  }
  updateOfflineStatus();
  updateDiagrams(copy);
  updateResult();
}

let savedLanguage;
try {
  savedLanguage = localStorage.getItem(languageKey);
} catch {
  // Language changes still work when storage is unavailable.
}
setLanguage(savedLanguage);

languageSelect.addEventListener('change', () => {
  setLanguage(languageSelect.value);
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // Keep the language for the current session.
  }
});

form.addEventListener('change', updateResult);
form.addEventListener('reset', () => setTimeout(updateResult, 0));
form.addEventListener('submit', event => event.preventDefault());
window.addEventListener('pageshow', updateResult);

function markNavigation() {
  const section = {
    '#result': '#power',
    '#config-title': '#setup',
  }[location.hash] ?? (location.hash || '#overview');
  for (const link of navLinks) {
    if (link.hash === section) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}
window.addEventListener('hashchange', markNavigation);
markNavigation();

async function prepareOffline() {
  try {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    offlineState = 'ready';
  } catch {
    offlineState = 'failed';
  }
  updateOfflineStatus();
}

prepareOffline();
