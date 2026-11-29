import { createTTS, createSounds } from './tts.js';

const ICOON = { gift: '🎁', follow: '✨', like: '❤️', share: '↗️' };

export function assetUrl(base, file) {
  const b = String(base || '.').replace(/\/$/, '');
  return `${b}/${file}`;
}

export function mountOverlay(container, options = {}) {
  const assetBase = options.assetBase || './assets';
  const preview = Boolean(options.preview);
  const voiceOnly = Boolean(options.voiceOnly);
  const showBanner = options.showBanner !== false && !voiceOnly;

  container.classList.add('overlay-root');
  if (preview) container.classList.add('preview');
  if (voiceOnly) container.classList.add('voice-only');
  if (options.interactive) container.classList.add('interactive');

  container.innerHTML = `
    ${showBanner ? `
    <aside class="banner" aria-label="Maatklaar">
      <img class="mark" src="${assetUrl(assetBase, 'logo-mark.svg')}" alt="">
      <div class="word">
        <div class="brand">Maat<span>klaar</span></div>
        <div class="tag">Probeer het gratis op maatklaar.nl</div>
      </div>
    </aside>` : ''}
    <div class="alerts" id="ov-alerts" aria-live="polite"></div>
    <div class="mute-vlag" id="ov-mute">Stem uit</div>
    <div class="stage">
      <div class="gunnar-wrap" id="ov-gunnar">
        <img src="${assetUrl(assetBase, 'gunnar.png')}" alt="Gunnar, de live-viking van Maatklaar">
      </div>
      <div class="bubble" id="ov-bubble" hidden>
        <div class="inner">
          <p class="vraag" id="ov-vraag" hidden></p>
          <p class="antwoord" id="ov-antwoord"></p>
        </div>
      </div>
    </div>
    <p class="voice-only-hint" id="ov-voice-hint">Gunnar praat mee (alleen stem). De banner van maatklaar.nl is hier niet in beeld, wel in zijn tekst.</p>
  `;

  const tts = createTTS({ lang: 'nl-NL' });
  const sounds = createSounds();
  const gunnar = container.querySelector('#ov-gunnar');
  const bubble = container.querySelector('#ov-bubble');
  const vraagEl = container.querySelector('#ov-vraag');
  const antwoordEl = container.querySelector('#ov-antwoord');
  const alerts = container.querySelector('#ov-alerts');
  const muteVlag = container.querySelector('#ov-mute');
  let bubbleTimer = 0;

  tts.on('start', () => gunnar?.classList.add('talking'));
  tts.on('end', () => gunnar?.classList.remove('talking'));

  function unlock() {
    tts.unlock();
    sounds.unlock();
  }

  function setMuted(waarde) {
    const aan = tts.setMuted(waarde);
    muteVlag?.classList.toggle('aan', aan);
    return aan;
  }

  function toonBubble({ vraag, antwoord, duur = 8000 }) {
    if (voiceOnly) return;
    antwoordEl.textContent = antwoord || '';
    if (vraag) {
      vraagEl.hidden = false;
      vraagEl.textContent = vraag;
    } else {
      vraagEl.hidden = true;
      vraagEl.textContent = '';
    }
    bubble.hidden = false;
    requestAnimationFrame(() => bubble.classList.add('zichtbaar'));
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.remove('zichtbaar');
      bubbleTimer = setTimeout(() => {
        bubble.hidden = true;
      }, 300);
    }, duur);
  }

  function toonAlert({ soort, titel, sub }) {
    if (voiceOnly) return;
    const el = document.createElement('div');
    el.className = 'alert';
    el.innerHTML = `
      <div class="icoon" aria-hidden="true">${ICOON[soort] || '✨'}</div>
      <div class="tekst">
        <p class="titel">${escapeHtml(titel)}</p>
        ${sub ? `<p class="sub">${sub}</p>` : ''}
      </div>`;
    alerts.prepend(el);
    gunnar?.classList.add('celebrate');
    setTimeout(() => gunnar?.classList.remove('celebrate'), 800);
    setTimeout(() => {
      el.classList.add('weg');
      setTimeout(() => el.remove(), 350);
    }, 5200);
    while (alerts.children.length > 3) alerts.lastElementChild?.remove();
  }

  function handle(event) {
    const soort = event?.kind || event?.type;
    const naam = event?.displayName || event?.user || 'een kijker';
    if (!event?.geenAlert) {
      if (soort === 'gift') {
        const gift = event.giftName || 'een cadeautje';
        const count = Number(event.count) || 1;
        const sub = count > 1
          ? `stuurt <strong>${escapeHtml(gift)}</strong> ×${count}`
          : `stuurt <strong>${escapeHtml(gift)}</strong>`;
        toonAlert({ soort: 'gift', titel: naam, sub });
        sounds.gift();
      } else if (soort === 'follow') {
        toonAlert({ soort: 'follow', titel: naam, sub: 'is gaan volgen!' });
        sounds.follow();
      } else if (soort === 'like') {
        toonAlert({ soort: 'like', titel: naam, sub: 'stuurt likes' });
        sounds.like();
      } else if (soort === 'share') {
        toonAlert({ soort: 'share', titel: naam, sub: 'heeft de live gedeeld' });
        sounds.like();
      }
    }

    if (event?.speak) {
      const vraag = event.vraag ? `${naam}: ${event.vraag}` : '';
      const duur = Math.min(16000, 4000 + String(event.speak).length * 80);
      toonBubble({ vraag, antwoord: event.speak, duur });
      tts.speak(event.speak);
    }
  }

  return { unlock, handle, setMuted, isMuted: () => tts.isMuted(), tts, sounds };
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
