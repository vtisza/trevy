// Put the link to the app here (Play Store page or APK) once it can be
// downloaded. Every button on the page then changes to "Get Trevy for Android",
// in the language of the page.
const DOWNLOAD_URL = '';

const MEASUREMENT_ID = 'G-BD3MRBBJH2';
const consentKey = 'trevy-analytics-consent';
const disableAnalytics = `ga-disable-${MEASUREMENT_ID}`;
const consent = document.querySelector('#cookie-consent');
const settings = document.querySelector('.cookie-settings');
let analyticsLoaded = false;
let openedFromSettings = false;

function readConsent() {
  try {
    return localStorage.getItem(consentKey);
  } catch {
    return null;
  }
}

function applyConsent(choice) {
  const accepted = choice === 'accepted';
  window[disableAnalytics] = !accepted;
  if (!accepted) {
    const streamCookie = `_ga_${MEASUREMENT_ID.slice(2)}`;
    for (const name of ['_ga', streamCookie]) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=trevy.dev`;
    }
    return;
  }

  if (analyticsLoaded) return;
  analyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(tag);
}

function showConsent(show) {
  consent.hidden = !show;
  settings.setAttribute('aria-expanded', String(show));
}

function saveConsent(choice) {
  try {
    localStorage.setItem(consentKey, choice);
  } catch {
    // The choice still applies on this page when storage is unavailable.
  }
  applyConsent(choice);
  showConsent(false);
  if (openedFromSettings) settings.focus();
  openedFromSettings = false;
}

settings.hidden = false;
const savedConsent = readConsent();
applyConsent(savedConsent);
showConsent(savedConsent !== 'accepted' && savedConsent !== 'declined');
settings.addEventListener('click', () => {
  openedFromSettings = true;
  showConsent(true);
  consent.querySelector('h2').focus({ preventScroll: true });
});
consent.querySelector('.cookie-decline').addEventListener('click', () => saveConsent('declined'));
consent.querySelector('.cookie-accept').addEventListener('click', () => saveConsent('accepted'));
addEventListener('storage', (event) => {
  if (event.key !== consentKey && event.key !== null) return;
  const choice = readConsent();
  applyConsent(choice);
  showConsent(choice !== 'accepted' && choice !== 'declined');
});

if (DOWNLOAD_URL) {
  for (const a of document.querySelectorAll('[data-get]')) {
    a.href = DOWNLOAD_URL;
    a.textContent = a.dataset.get;
    a.hidden = false;
  }
  const note = document.querySelector('[data-note]');
  note.textContent = note.dataset.note;
}

// Languages: offer the reader's own, as the app would pick it, unless this is it.
const pick = document.querySelector('.pick');
const own = navigator.languages.map((l) => pick.querySelector(`[hreflang="${l.split('-')[0].toLowerCase()}"]`)).find(Boolean);
if (own?.dataset.offer) {
  const offer = document.querySelector('.offer');
  offer.href = own.href;
  offer.lang = own.lang;
  offer.dir = 'auto';
  offer.textContent = own.dataset.offer;
  offer.hidden = false;
}
addEventListener('click', (event) => {
  if (!pick.contains(event.target)) pick.open = false;
});
pick.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !pick.open) return;
  pick.open = false;
  pick.querySelector('summary').focus();
});

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Trail signs, from the app's own set.
const signs = document.querySelector('.signs');
for (let i = 0; i < 24; i++) {
  const s = document.createElement('i');
  s.style.setProperty('--i', i);
  signs.append(s);
}

// "Start hike" as each language of the app says it. Twice, for a seamless loop.
const start = ['Start hike', 'Túra indítása', 'Tour starten', 'Démarrer', 'ハイキング開始',
  'Iniciar ruta', 'Začít túru', 'بدء الرحلة', 'Inizia escursione', 'Starta vandring',
  '하이킹 시작', 'Rozpocznij wędrówkę', 'Έναρξη πεζοπορίας', 'Wandeling starten',
  'हाइक शुरू करें', 'Iniciar caminhada', 'Почати похід', 'Yürüyüşü başlat', '开始徒步',
  'Începe drumeția', 'Mulai mendaki', 'Начать поход'];
const run = document.querySelector('.run');
for (const t of calm ? start : [...start, ...start]) {
  const s = document.createElement('bdi');
  s.textContent = t;
  run.append(s);
}

// The trail: from the pass in the ridge, by way of every sign, walked by scrolling.
const hike = document.querySelector('.hike'), trail = document.querySelector('.trail');
const bed = trail.querySelector('.bed'), walked = trail.querySelector('.walked');
let length = 0, heights = [];

function lay() {
  const box = hike.getBoundingClientRect(), w = box.width, h = box.height;
  trail.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const wide = w > 860;
  const at = [[w * 650 / 1440, -w * 0.091]]; // the pass of .ridge
  for (const e of hike.querySelectorAll('.wp, .blaze')) {
    const r = e.getBoundingClientRect();
    at.push([r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]);
  }
  at.push([at.at(-1)[0], h]);
  let d = `M${at[0]}`;
  for (let i = 1; i < at.length; i++) {
    const [x0, y0] = at[i - 1], [x1, y1] = at[i], dy = y1 - y0;
    if (i < 3) {
      d += ` C${x0},${y0 + dy * .5} ${x1},${y1 - dy * .5} ${x1},${y1}`;
      continue;
    }
    // Between two signs the path wanders to one side, then to the other.
    const s = (wide ? 44 : 9) * (i % 2 ? 1 : -1), xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
    d += ` C${x0 + s},${y0 + dy * .16} ${x0 + s * 1.6},${y0 + dy * .34} ${xm},${ym}`
       + ` S${x1 - s},${y1 - dy * .16} ${x1},${y1}`;
  }
  bed.setAttribute('d', d);
  walked.setAttribute('d', d);
  length = walked.getTotalLength();
  walked.style.strokeDasharray = length;
  // Height reached after each part, to keep the walker level with the reader.
  heights = Array.from({ length: 201 }, (_, i) => walked.getPointAtLength(length * i / 200).y);
  walk();
}

function walk() {
  const y = innerHeight * .62 - hike.getBoundingClientRect().top;
  let i = heights.findIndex(v => v > y);
  let part = 1;
  if (i === 0) part = 0;
  else if (i > 0) part = (i - 1 + (y - heights[i - 1]) / (heights[i] - heights[i - 1])) / 200;
  walked.style.strokeDashoffset = calm ? 0 : length * (1 - part);
}

let due = false;
addEventListener('scroll', () => {
  if (due) return;
  due = true;
  requestAnimationFrame(() => { due = false; walk(); });
}, { passive: true });
new ResizeObserver(lay).observe(hike);
lay();
