import { mountOverlay } from './overlay-ui.js';
import { pickReply } from './canned.js';

const params = new URLSearchParams(location.search);
const voiceOnly = params.get('voice') === '1' || params.get('voice-only') === '1';
const autoDemo = params.get('demo') === '1';

const overlay = mountOverlay(document.getElementById('toneel'), {
  assetBase: './assets',
  preview: true,
  voiceOnly,
  showBanner: !voiceOnly,
  interactive: false,
});

const startBtn = document.getElementById('start');
const poort = document.getElementById('poort');
const form = document.getElementById('chat-form');
const invoer = document.getElementById('bericht');
const muteBtn = document.getElementById('mute');
const tip = document.getElementById('stem-tip');

let gestart = false;
let muted = false;
let bezig = false;
let promoIndex = 0;
let laatsteSpraak = 0;
const WACHTTIJD = 9000;
const wachtrij = [];

function updateMuteKnop() {
  muteBtn.textContent = muted ? 'Stem aan' : 'Stem uit';
  muteBtn.classList.toggle('aan', muted);
  muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
}

function zetMute(waarde) {
  muted = overlay.setMuted(waarde);
  updateMuteKnop();
}

function start() {
  if (gestart) return;
  gestart = true;
  overlay.unlock();
  startBtn.closest('.demo-intro')?.setAttribute('hidden', '');
  poort.classList.add('aan');
  invoer?.focus();
  tip.textContent = stemTip();
  speel({ kind: 'promo', speak: 'Hoi! Ik ben Gunnar, de live-viking van Maatklaar. Typ een bericht of tik op cadeau of volger, dan reageer ik.', displayName: 'Gunnar' }, true);
  setInterval(misschienPromo, 5000);
}

function stemTip() {
  const naam = overlay.tts.getVoiceName();
  if (!overlay.tts.beschikbaar()) {
    return 'Deze browser heeft geen voorleesstem. Probeer Chrome, en zet je geluid aan.';
  }
  if (/nederlands|dutch|^nl/i.test(naam) || naam === 'standaardstem') {
    return `Stem: ${naam}. Op Android: installeer eventueel “Nederlands” bij Instellingen → Toegankelijkheid → Tekst-naar-spraak.`;
  }
  return `Stem: ${naam}. Voor een Nederlandse stem: installeer die in Android (Instellingen → Toegankelijkheid → Tekst-naar-spraak) en herlaad deze pagina.`;
}

function misschienPromo() {
  if (!gestart || muted || bezig || wachtrij.length) return;
  if (Date.now() - laatsteSpraak < 150000) return;
  const r = pickReply({ kind: 'promo' }, { promoIndex: promoIndex++ });
  enqueue({ ...r, kind: 'promo' });
}

function enqueue(item, vooraan = false) {
  if (item.skip) return;
  if (vooraan) wachtrij.unshift(item);
  else wachtrij.push(item);
  pomp();
}

function pomp() {
  if (bezig || !wachtrij.length) return;
  const wacht = WACHTTIJD - (Date.now() - laatsteSpraak);
  if (laatsteSpraak && wacht > 0) {
    setTimeout(pomp, wacht);
    return;
  }
  const item = wachtrij.shift();
  speel(item, false);
}

function speel(item, negeerCooldown) {
  bezig = true;
  overlay.handle(item);
  laatsteSpraak = Date.now();
  const duur = muted || !item.speak ? 600 : Math.min(12000, 1800 + String(item.speak).length * 55);
  setTimeout(() => {
    bezig = false;
    if (!negeerCooldown) laatsteSpraak = Date.now();
    pomp();
  }, duur);
}

function giftOfVolger(kind, extra = {}) {
  if (!gestart) start();
  const user = 'Jij';
  const r = pickReply({ kind, user, ...extra }, { promoIndex });
  const payload = { ...r, ...extra };
  // Alert meteen in beeld; stem/ballonnen via de wachtrij (niet dubbel).
  overlay.handle({ ...payload, speak: '', alleenAlert: true });
  enqueue({ ...payload, geenAlert: true }, true);
}

document.getElementById('btn-gift').addEventListener('click', () => {
  giftOfVolger('gift', { giftName: 'Roos', count: 5 });
});
document.getElementById('btn-volger').addEventListener('click', () => {
  giftOfVolger('follow');
});
document.getElementById('btn-like').addEventListener('click', () => {
  giftOfVolger('like');
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!gestart) start();
  const text = invoer.value.trim();
  if (!text) return;
  invoer.value = '';
  const r = pickReply({ kind: 'chat', user: 'Jij', text });
  if (r.skip) {
    toonSkip(r.reason);
    return;
  }
  enqueue(r);
});

function toonSkip(reden) {
  const map = {
    schelden: 'Dat bericht sla ik over.',
    spam: 'Dat lijkt op spam, die sla ik over.',
    naam: 'Die naam lees ik niet voor.',
    leeg: '',
  };
  const t = map[reden];
  if (t) overlay.handle({ kind: 'chat', speak: t, displayName: 'Gunnar' });
}

muteBtn.addEventListener('click', () => zetMute(!muted));
startBtn.addEventListener('click', start);

document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    e.preventDefault();
    zetMute(!muted);
  }
});

updateMuteKnop();

if (autoDemo) {
  // Voor screenshots en geautomatiseerde tests (niet de normale telefoonflow).
  window.addEventListener('load', () => {
    start();
    setTimeout(() => giftOfVolger('gift', { giftName: 'Roos', count: 5 }), 700);
    setTimeout(() => {
      const r = pickReply({ kind: 'chat', user: 'Jij', text: 'Wat is Maatklaar?' });
      enqueue(r, true);
    }, 1400);
  });
}
