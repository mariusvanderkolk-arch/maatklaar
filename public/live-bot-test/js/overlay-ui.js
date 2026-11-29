import { createTTS, createSounds } from './tts.js';

const ICOON = { gift: '🎁', follow: '✨', like: '❤️', share: '↗️' };

export function assetUrl(base, file) {
  const b = String(base || '.').replace(/\/$/, '');
  return `${b}/${file}`;
}

function pfpSrc(assetBase, url) {
  const u = String(url || '').trim();
  if (!u) return '';
  if (u.startsWith('data:') || u.startsWith('blob:') || u.startsWith('.') || u.startsWith('/')) return u;
  if (u.startsWith('http://127.') || u.startsWith('http://localhost') || u.startsWith(location.origin)) return u;
  try {
    const parsed = new URL(u, location.href);
    if (/tiktokcdn|tiktok\.com|muscdn|byteimg/i.test(parsed.hostname)) {
      return `/api/pfp?u=${encodeURIComponent(parsed.href)}`;
    }
  } catch { /* lokaal pad */ }
  return u;
}

export function mountOverlay(container, options = {}) {
  const assetBase = options.assetBase || './assets';
  const voiceOnly = Boolean(options.voiceOnly);
  const showBanner = options.showBanner !== false && !voiceOnly;
  const startFonds = options.fonds || { current: 280, goal: 3000, name: "Rico's Opmeet-fonds" };

  container.classList.add('scene');
  if (voiceOnly) container.classList.add('voice-only');
  if (options.interactive) container.classList.add('interactive');

  container.innerHTML = `
    <div class="scene-bg" aria-hidden="true"></div>
    ${voiceOnly ? '' : `
    <div class="rico-wrap" id="ov-rico">
      <img class="rico-still aan" id="ov-still" src="${assetUrl(assetBase, 'rico-closeup.jpg')}" alt="Rico, de baas van Opmeet City">
      <video class="rico-vid" id="vid-idle" muted loop playsinline preload="metadata" poster="${assetUrl(assetBase, 'rico-closeup.jpg')}" src="${assetUrl(assetBase, 'rico-idle.mp4')}"></video>
      <video class="rico-vid" id="vid-talk" muted loop playsinline preload="metadata" src="${assetUrl(assetBase, 'rico-talking.mp4')}"></video>
      <video class="rico-vid" id="vid-laugh" muted playsinline preload="metadata" src="${assetUrl(assetBase, 'rico-laugh.mp4')}"></video>
    </div>
    <div class="top-stack">
      ${showBanner ? `
      <aside class="banner" aria-label="Maatklaar">
        <img class="mark" src="${assetUrl(assetBase, 'logo-mark.svg')}" alt="">
        <div class="word">
          <div class="brand">Maat<span>klaar</span></div>
          <div class="tag">Probeer het gratis op maatklaar.nl</div>
        </div>
      </aside>` : ''}
      <h1 class="sticker sticker-top">Vraag Rico<br>alles! <span class="emo">🔨</span></h1>
      <div class="fonds" id="ov-fonds" aria-live="polite">
        <p class="fonds-label" id="ov-fonds-label"></p>
        <div class="fonds-bar">
          <div class="fonds-fill" id="ov-fonds-fill"></div>
          <div class="fonds-pct" id="ov-fonds-pct"></div>
        </div>
      </div>
    </div>
    <p class="sticker sticker-bottom">Ik roast je profielfoto <span class="emo">🔥</span></p>
    <div class="ai-label">AI-personage</div>
    <aside class="roast-card" id="ov-roast" hidden>
      <img id="ov-roast-img" alt="">
      <div class="meta">
        <p class="badge">Roast</p>
        <p class="naam" id="ov-roast-naam"></p>
      </div>
    </aside>`}
    <div class="alerts" id="ov-alerts" aria-live="polite"></div>
    <div class="mute-vlag" id="ov-mute">Stem uit</div>
    <div class="deeltjes" id="ov-deeltjes"></div>
    <div class="bubble" id="ov-bubble" hidden>
      <div class="inner">
        <p class="vraag" id="ov-vraag" hidden></p>
        <p class="antwoord" id="ov-antwoord"></p>
      </div>
    </div>
    <p class="voice-only-hint" id="ov-voice-hint">Rico praat mee (alleen stem). De banner van maatklaar.nl is hier niet in beeld, wel in zijn tekst.</p>
  `;

  const bgEl = container.querySelector('.scene-bg');
  if (bgEl) {
    bgEl.style.backgroundImage = `linear-gradient(180deg, rgba(40, 8, 30, 0.12) 0%, rgba(12, 8, 16, 0.08) 50%, rgba(8, 4, 12, 0.45) 100%), url("${assetUrl(assetBase, 'opmeet-city-sunset.jpg')}")`;
  }

  const browserTts = createTTS({ lang: 'nl-NL' });
  const sounds = createSounds();
  const vids = {
    idle: container.querySelector('#vid-idle'),
    talk: container.querySelector('#vid-talk'),
    laugh: container.querySelector('#vid-laugh'),
  };
  const still = container.querySelector('#ov-still');
  const bubble = container.querySelector('#ov-bubble');
  const vraagEl = container.querySelector('#ov-vraag');
  const antwoordEl = container.querySelector('#ov-antwoord');
  const alerts = container.querySelector('#ov-alerts');
  const muteVlag = container.querySelector('#ov-mute');
  const deeltjes = container.querySelector('#ov-deeltjes');
  const roastCard = container.querySelector('#ov-roast');
  const roastImg = container.querySelector('#ov-roast-img');
  const roastNaam = container.querySelector('#ov-roast-naam');
  let bubbleTimer = 0;
  let roastTimer = 0;
  let clip = 'still';
  let videoKlaar = false;
  let audioEl = null;
  let analyser = null;
  let audioCtx = null;
  let lipRaf = 0;
  let speakClip = 'talk';

  function audioContext() {
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  }

  function setFonds(staat = {}) {
    const current = Math.max(0, Number(staat.current) || 0);
    const goal = Math.max(1, Number(staat.goal) || 3000);
    const name = staat.name || "Rico's Opmeet-fonds";
    const pct = Math.min(100, Math.round((current / goal) * 1000) / 10);
    const label = container.querySelector('#ov-fonds-label');
    const fill = container.querySelector('#ov-fonds-fill');
    const pctEl = container.querySelector('#ov-fonds-pct');
    if (label) label.textContent = `${name} ${current}/${goal}`;
    if (fill) fill.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${Math.round(pct)}%`;
  }
  setFonds(startFonds);

  function setClip(naam) {
    if (voiceOnly) return;
    const doel = (videoKlaar && vids[naam]) ? naam : 'still';
    if (clip === doel) return;
    clip = doel;
    if (still) still.classList.toggle('aan', doel === 'still');
    Object.entries(vids).forEach(([k, v]) => {
      if (!v) return;
      const aan = k === doel;
      v.classList.toggle('aan', aan);
      if (aan) {
        if (k !== 'idle') {
          try { v.currentTime = 0; } catch { /* negeren */ }
        }
        v.play().catch(() => {});
      } else if (k !== 'idle') {
        v.pause();
      }
    });
  }

  function klaarMetVideos() {
    if (videoKlaar) return;
    const idle = vids.idle;
    if (!idle) return;
    if (idle.readyState >= 2 && idle.videoWidth > 100) {
      videoKlaar = true;
      if (clip === 'still') setClip('idle');
      else setClip(clip === 'still' ? 'idle' : clip);
    }
  }
  Object.values(vids).forEach((v) => {
    if (!v) return;
    v.addEventListener('loadeddata', klaarMetVideos);
    v.addEventListener('canplay', klaarMetVideos);
    v.addEventListener('error', () => { /* still blijft zichtbaar */ });
  });
  if (vids.laugh) {
    vids.laugh.addEventListener('ended', () => {
      if (speakClip === 'talk') setClip('talk');
      else setClip('idle');
    });
  }

  function laadVideos() {
    Object.values(vids).forEach((v) => {
      if (!v) return;
      try { v.preload = 'auto'; v.load(); } catch { /* negeren */ }
    });
    vids.idle?.play().then(() => klaarMetVideos()).catch(() => {});
  }

  function stopLip() {
    if (lipRaf) cancelAnimationFrame(lipRaf);
    lipRaf = 0;
    if (vids.talk) vids.talk.playbackRate = 1;
    speakClip = 'idle';
    if (clip === 'talk' || clip === 'laugh') setClip('idle');
  }

  function lipVanAnalyser() {
    if (!analyser) return;
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let som = 0;
      for (let i = 0; i < data.length; i += 1) {
        const x = (data[i] - 128) / 128;
        som += x * x;
      }
      const rms = Math.sqrt(som / data.length);
      if (vids.talk && clip === 'talk') {
        vids.talk.playbackRate = rms < 0.03 ? 0.85 : Math.min(1.25, 0.95 + rms * 1.6);
      }
      lipRaf = requestAnimationFrame(tick);
    };
    if (lipRaf) cancelAnimationFrame(lipRaf);
    lipRaf = requestAnimationFrame(tick);
  }

  function unlock() {
    browserTts.unlock();
    sounds.unlock();
    const c = audioContext();
    c?.resume?.();
    laadVideos();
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

  function toonRoast({ url, naam }) {
    if (voiceOnly || !roastCard) return;
    const src = pfpSrc(assetBase, url);
    if (roastImg) {
      roastImg.src = src || assetUrl(assetBase, 'pfp-sem.svg');
      roastImg.alt = naam ? `Profielfoto van ${naam}` : 'Profielfoto';
    }
    if (roastNaam) roastNaam.textContent = naam ? `@${String(naam).replace(/^@/, '')}` : 'kijker';
    roastCard.hidden = false;
    requestAnimationFrame(() => roastCard.classList.add('aan'));
    clearTimeout(roastTimer);
    roastTimer = setTimeout(() => {
      roastCard.classList.remove('aan');
      roastTimer = setTimeout(() => { roastCard.hidden = true; }, 280);
    }, 7000);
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
      goudRegen();
      speakClip = 'talk';
      setClip('laugh');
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
        } catch { /* element al gekoppeld */ }
      }
      const klaar = () => { stopLip(); resolve(); };
      audio.addEventListener('ended', klaar, { once: true });
      audio.addEventListener('error', klaar, { once: true });
      speakClip = 'talk';
      setClip(clip === 'laugh' ? 'laugh' : 'talk');
      audio.play().catch(() => {
        setTimeout(klaar, 4000);
      });
    });
  }

  async function spreek(tekst, audioUrl) {
    const t = String(tekst || '').trim();
    if (!t || browserTts.isMuted()) return;
    unlock();
    speakClip = 'talk';
    if (clip !== 'laugh') setClip('talk');
    if (audioUrl) {
      try {
        await speelAudio(audioUrl);
        return;
      } catch (err) {
        console.warn('Audio afspelen mislukt, browserstem volgt', err);
      }
    }
    await new Promise((resolve) => {
      browserTts.speak(t, { onend: resolve });
    });
    stopLip();
  }

  function handle(event) {
    if (event?.type === 'fonds' || event?.fonds) {
      setFonds(event.fonds || event);
      if (event.type === 'fonds' && !event.speak) return;
    }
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

    if (event?.roast) {
      toonRoast({ url: event.profilePictureUrl, naam });
    }

    if (event?.speak) {
      const vraag = event.vraag ? `${naam}: ${event.vraag}` : '';
      const duur = Math.min(16000, 4000 + String(event.speak).length * 80);
      toonBubble({ vraag, antwoord: event.speak, duur });
      if (!event.stil && !event.alleenAlert) spreek(event.speak, event.audioUrl);
    }
  }

  return {
    unlock,
    handle,
    setMuted,
    setFonds,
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
