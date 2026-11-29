import { createTTS, createSounds } from './tts.js';

const ICOON = { gift: '🎁', follow: '✨', like: '❤️', share: '↗️' };

export function assetUrl(base, file) {
  const b = String(base || '.').replace(/\/$/, '');
  return `${b}/${file}`;
}

export function mountOverlay(container, options = {}) {
  const assetBase = options.assetBase || './assets';
  const voiceOnly = Boolean(options.voiceOnly);
  const showBanner = options.showBanner !== false && !voiceOnly;

  container.classList.add('scene');
  if (voiceOnly) container.classList.add('voice-only');
  if (options.interactive) container.classList.add('interactive');

  container.innerHTML = `
    <div class="scene-bg" aria-hidden="true"></div>
    ${showBanner ? `
    <aside class="banner" aria-label="Maatklaar">
      <img class="mark" src="${assetUrl(assetBase, 'logo-mark.svg')}" alt="">
      <div class="word">
        <div class="brand">Maat<span>klaar</span></div>
        <div class="tag">Probeer het gratis op maatklaar.nl</div>
      </div>
    </aside>` : ''}
    ${voiceOnly ? '' : '<div class="ai-label">AI-personage</div>'}
    <div class="alerts" id="ov-alerts" aria-live="polite"></div>
    <div class="mute-vlag" id="ov-mute">Stem uit</div>
    <div class="deeltjes" id="ov-deeltjes"></div>
    <div class="stage">
      <div class="rico-wrap idle" id="ov-rico">
        <img class="pose pose-closed" src="${assetUrl(assetBase, 'rico-neutral.png')}" alt="Rico, de baas van Opmeet City">
        <img class="pose pose-mid" src="${assetUrl(assetBase, 'rico-speak-mid.png')}" alt="">
        <img class="pose pose-open" src="${assetUrl(assetBase, 'rico-speak-open.png')}" alt="">
        <img class="pose pose-gift" src="${assetUrl(assetBase, 'rico-gift.png')}" alt="">
      </div>
      <div class="bubble" id="ov-bubble" hidden>
        <div class="inner">
          <p class="vraag" id="ov-vraag" hidden></p>
          <p class="antwoord" id="ov-antwoord"></p>
        </div>
      </div>
    </div>
    <p class="voice-only-hint" id="ov-voice-hint">Rico praat mee (alleen stem). De banner van maatklaar.nl is hier niet in beeld, wel in zijn tekst.</p>
  `;

  const bgEl = container.querySelector('.scene-bg');
  if (bgEl) bgEl.style.backgroundImage = `linear-gradient(180deg, rgba(20, 10, 8, 0.08) 0%, rgba(12, 8, 10, 0.12) 50%, rgba(8, 6, 8, 0.38) 100%), url("${assetUrl(assetBase, 'opmeet-city-sunset.jpg')}")`;
  ['rico-neutral.png', 'rico-speak-mid.png', 'rico-speak-open.png', 'rico-gift.png'].forEach((f) => {
    const im = new Image();
    im.src = assetUrl(assetBase, f);
  });

  const browserTts = createTTS({ lang: 'nl-NL' });
  const sounds = createSounds();
  const rico = container.querySelector('#ov-rico');
  const bubble = container.querySelector('#ov-bubble');
  const vraagEl = container.querySelector('#ov-vraag');
  const antwoordEl = container.querySelector('#ov-antwoord');
  const alerts = container.querySelector('#ov-alerts');
  const muteVlag = container.querySelector('#ov-mute');
  const deeltjes = container.querySelector('#ov-deeltjes');
  let bubbleTimer = 0;
  let celebrateTimer = 0;
  let audioEl = null;
  let analyser = null;
  let audioCtx = null;
  let lipRaf = 0;
  let fakeLip = 0;
  let mond = 'closed';

  function audioContext() {
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  }

  function zetMond(stand) {
    if (mond === stand) return;
    mond = stand;
    rico?.classList.remove('mouth-mid', 'mouth-open');
    if (stand === 'mid') rico?.classList.add('mouth-mid');
    if (stand === 'open') rico?.classList.add('mouth-open');
  }

  function stopLip() {
    if (lipRaf) cancelAnimationFrame(lipRaf);
    lipRaf = 0;
    if (fakeLip) clearInterval(fakeLip);
    fakeLip = 0;
    zetMond('closed');
    rico?.classList.add('idle');
  }

  function lipVanAnalyser() {
    if (!analyser || !rico) return stopLip();
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let som = 0;
      for (let i = 0; i < data.length; i += 1) {
        const x = (data[i] - 128) / 128;
        som += x * x;
      }
      const rms = Math.sqrt(som / data.length);
      if (rms < 0.035) zetMond('closed');
      else if (rms < 0.11) zetMond('mid');
      else zetMond('open');
      lipRaf = requestAnimationFrame(tick);
    };
    rico.classList.remove('idle');
    lipRaf = requestAnimationFrame(tick);
  }

  function nepLipSync() {
    stopLip();
    rico?.classList.remove('idle');
    let fase = 0;
    fakeLip = setInterval(() => {
      fase += 1;
      const r = Math.random();
      if (r < 0.22) zetMond('closed');
      else if (r < 0.62) zetMond('mid');
      else zetMond('open');
    }, 90);
  }

  function unlock() {
    browserTts.unlock();
    sounds.unlock();
    const c = audioContext();
    c?.resume?.();
  }

  function setMuted(waarde) {
    const aan = browserTts.setMuted(waarde);
    if (aan) {
      try { audioEl?.pause(); } catch { /* negeren */ }
      stopLip();
    }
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
      bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 300);
    }, duur);
  }

  function goudRegen() {
    if (!deeltjes) return;
    for (let i = 0; i < 14; i += 1) {
      const el = document.createElement('span');
      el.className = 'deeltje';
      el.style.left = `${18 + Math.random() * 64}%`;
      el.style.animationDelay = `${Math.random() * 0.25}s`;
      el.style.animationDuration = `${1.1 + Math.random() * 0.5}s`;
      deeltjes.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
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
    if (soort === 'gift' || soort === 'follow') {
      rico?.classList.add('celebrate');
      goudRegen();
      clearTimeout(celebrateTimer);
      celebrateTimer = setTimeout(() => rico?.classList.remove('celebrate'), 2000);
    }
    setTimeout(() => {
      el.classList.add('weg');
      setTimeout(() => el.remove(), 350);
    }, 5200);
    while (alerts.children.length > 3) alerts.lastElementChild?.remove();
  }

  function speelAudio(url) {
    return new Promise((resolve) => {
      try { audioEl?.pause(); } catch { /* negeren */ }
      stopLip();
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      audioEl = audio;
      const ctx = audioContext();
      if (ctx) {
        ctx.resume?.();
        try {
          const src = ctx.createMediaElementSource(audio);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          src.connect(analyser);
          analyser.connect(ctx.destination);
          lipVanAnalyser();
        } catch {
          // Element al gekoppeld of autoplay-beleid: val terug op ritmische mond.
          nepLipSync();
        }
      } else {
        nepLipSync();
      }
      const klaar = () => { stopLip(); resolve(); };
      audio.addEventListener('ended', klaar, { once: true });
      audio.addEventListener('error', klaar, { once: true });
      audio.play().catch(() => {
        nepLipSync();
        // als autoplay faalt, sluit na een schatting
        setTimeout(klaar, 4000);
      });
    });
  }

  async function spreek(tekst, audioUrl) {
    const t = String(tekst || '').trim();
    if (!t || browserTts.isMuted()) return;
    unlock();
    if (audioUrl) {
      try {
        await speelAudio(audioUrl);
        return;
      } catch (err) {
        console.warn('Audio afspelen mislukt, browserstem volgt', err);
        stopLip();
      }
    }
    nepLipSync();
    await new Promise((resolve) => {
      browserTts.speak(t, { onend: resolve });
    });
    stopLip();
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
      if (!event.stil) spreek(event.speak, event.audioUrl);
    }
  }

  return {
    unlock,
    handle,
    setMuted,
    isMuted: () => browserTts.isMuted(),
    tts: browserTts,
    sounds,
    spreek,
  };
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
