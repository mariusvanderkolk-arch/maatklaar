import { createTTS, createSounds } from './tts.js';
import { createLipSync } from './lipsync.js';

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
      <video class="rico-vid idle-laag" id="vid-idle" muted playsinline preload="metadata" poster="${assetUrl(assetBase, 'rico-closeup.jpg')}" src="${assetUrl(assetBase, 'rico-idle.mp4')}"></video>
      <video class="rico-vid idle-laag" id="vid-idle-b" muted playsinline preload="metadata" src="${assetUrl(assetBase, 'rico-idle.mp4')}"></video>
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
    idleB: container.querySelector('#vid-idle-b'),
    talk: container.querySelector('#vid-talk'),
    laugh: container.querySelector('#vid-laugh'),
  };
  const still = container.querySelector('#ov-still');
  const ricoWrap = container.querySelector('#ov-rico');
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
  let audioBron = null;
  let audioCtx = null;
  let speakClip = 'idle';
  let idleVoorgrond = 'idle';
  let laughTimer = 0;
  const IDLE_XFADE = 0.42;
  const lips = ricoWrap
    ? createLipSync({
      wrap: ricoWrap,
      assetBase,
      getVideo: () => {
        if (clip === 'laugh') return vids.laugh;
        return idleVoorgrond === 'idleB' ? (vids.idleB || vids.idle) : vids.idle;
      },
    })
    : null;
  lips?.laad();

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

  function idleVideos() {
    return [vids.idle, vids.idleB].filter(Boolean);
  }

  function zetIdleZichtbaar() {
    const voor = idleVoorgrond === 'idleB' ? vids.idleB : vids.idle;
    const achter = idleVoorgrond === 'idleB' ? vids.idle : vids.idleB;
    idleVideos().forEach((v) => {
      const aan = clip === 'idle' && (v === voor || v === achter);
      v.classList.toggle('aan', v === voor && clip === 'idle');
      if (v === voor && clip === 'idle') {
        v.style.opacity = '1';
        v.play().catch(() => {});
      } else if (v === achter && clip === 'idle') {
        // achtergrondclip tijdens crossfade, anders weg
        if (!v.classList.contains('aan') && (Number(v.style.opacity) || 0) < 0.02) {
          v.style.opacity = '0';
        }
      } else {
        v.style.opacity = '0';
        v.classList.remove('aan');
      }
      void aan;
    });
  }

  function tikIdleLoop() {
    if (clip !== 'idle') return;
    const voor = idleVoorgrond === 'idleB' ? vids.idleB : vids.idle;
    const achter = idleVoorgrond === 'idleB' ? vids.idle : vids.idleB;
    if (!voor || !achter || !voor.duration) return;
    const rest = voor.duration - voor.currentTime;
    if (rest <= IDLE_XFADE + 0.03) {
      if (achter.paused || achter.currentTime > IDLE_XFADE) {
        try { achter.currentTime = 0; } catch { /* negeren */ }
        achter.play().catch(() => {});
      }
      const t = Math.max(0, Math.min(1, (IDLE_XFADE - Math.max(0, rest)) / IDLE_XFADE));
      achter.style.opacity = String(t);
      voor.style.opacity = String(1 - t);
      achter.classList.add('aan');
      voor.classList.add('aan');
      if (t >= 0.99 || rest <= 0.02) {
        voor.pause();
        try { voor.currentTime = 0; } catch { /* negeren */ }
        voor.style.opacity = '0';
        voor.classList.remove('aan');
        achter.style.opacity = '1';
        achter.classList.add('aan');
        idleVoorgrond = idleVoorgrond === 'idleB' ? 'idle' : 'idleB';
      }
    }
  }

  function setClip(naam) {
    if (voiceOnly) return;
    let doel = naam;
    if (doel === 'talk' && lips?.isKlaar()) doel = 'idle';
    if (!(videoKlaar && (vids[doel] || doel === 'idle'))) doel = (videoKlaar && vids.idle) ? 'idle' : 'still';
    const vorige = clip;
    clip = doel;
    lips?.setLachen(doel === 'laugh');
    if (still) still.classList.toggle('aan', doel === 'still');
    if (vids.talk) {
      const praatFallback = doel === 'talk';
      vids.talk.classList.toggle('aan', praatFallback);
      if (praatFallback) {
        try { vids.talk.currentTime = 0; } catch { /* negeren */ }
        vids.talk.play().catch(() => {});
      } else {
        vids.talk.pause();
      }
    }
    if (vids.laugh) {
      const lach = doel === 'laugh';
      vids.laugh.classList.toggle('aan', lach);
      if (lach) {
        try { vids.laugh.currentTime = 0; } catch { /* negeren */ }
        vids.laugh.play().catch(() => {});
        clearTimeout(laughTimer);
        const ms = Math.max(800, ((vids.laugh.duration || 5) * 1000) + 250);
        laughTimer = setTimeout(klaarMetLachen, ms);
      } else {
        clearTimeout(laughTimer);
        if (vorige === 'laugh') vids.laugh.pause();
      }
    }
    if (doel === 'idle') {
      const voor = idleVoorgrond === 'idleB' ? vids.idleB : vids.idle;
      if (voor) {
        voor.classList.add('aan');
        voor.style.opacity = '1';
        voor.play().catch(() => {});
      }
    } else {
      idleVideos().forEach((v) => {
        v.classList.remove('aan');
        v.style.opacity = '0';
        if (doel !== 'laugh') v.pause();
      });
    }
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
  function klaarMetLachen() {
    if (clip !== 'laugh') return;
    if (speakClip === 'talk' && !lips?.isKlaar()) setClip('talk');
    else setClip('idle');
  }
  if (vids.laugh) {
    vids.laugh.addEventListener('ended', klaarMetLachen);
    vids.laugh.addEventListener('timeupdate', () => {
      const v = vids.laugh;
      if (clip === 'laugh' && v.duration && v.currentTime >= v.duration - 0.12) klaarMetLachen();
    });
  }
  if (vids.idle && vids.idleB) {
    const loopTik = () => {
      tikIdleLoop();
      requestAnimationFrame(loopTik);
    };
    requestAnimationFrame(loopTik);
  } else if (vids.idle) {
    vids.idle.loop = true;
  }

  function laadVideos() {
    Object.values(vids).forEach((v) => {
      if (!v) return;
      try { v.preload = 'auto'; v.load(); } catch { /* negeren */ }
    });
    vids.idle?.play().then(() => klaarMetVideos()).catch(() => {});
  }

  function koppelAnalyser(audio) {
    const ctx = audioContext();
    if (!ctx) return null;
    ctx.resume?.();
    try {
      if (!audioBron || audioBron.mediaElement !== audio) {
        audioBron = ctx.createMediaElementSource(audio);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.38;
        audioBron.connect(analyser);
        analyser.connect(ctx.destination);
      }
      return analyser;
    } catch {
      return analyser;
    }
  }

  function stopLip() {
    speakClip = 'idle';
    lips?.stop();
    if (vids.talk) vids.talk.playbackRate = 1;
    if (clip === 'talk' || clip === 'laugh') setClip('idle');
  }

  function unlock() {
    browserTts.unlock();
    sounds.unlock();
    const c = audioContext();
    c?.resume?.();
    laadVideos();
    lips?.laad();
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

  async function haalVisemes(url) {
    if (!url) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  function startMond(audio, meta, tekst) {
    const node = audio ? koppelAnalyser(audio) : null;
    const visemes = meta?.visemes || [];
    const words = meta?.words || [];
    const duration = audio && Number.isFinite(audio.duration) ? audio.duration : 0;
    if (lips?.isKlaar()) {
      if (clip !== 'laugh') setClip('idle');
      lips.start({ analyser: node, audioEl: audio, visemes, words, text: tekst, duration });
    } else {
      speakClip = 'talk';
      if (clip !== 'laugh') setClip('talk');
    }
  }

  function speelAudio(url, meta, tekst) {
    return new Promise((resolve) => {
      try { audioEl?.pause(); } catch { /* negeren */ }
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      audioEl = audio;
      const klaar = () => { stopLip(); resolve(); };
      audio.addEventListener('ended', klaar, { once: true });
      audio.addEventListener('error', klaar, { once: true });
      const start = () => startMond(audio, meta, tekst);
      if (audio.readyState >= 1) start();
      else audio.addEventListener('loadedmetadata', start, { once: true });
      speakClip = 'talk';
      if (clip !== 'laugh') setClip(lips?.isKlaar() ? 'idle' : 'talk');
      audio.play().catch(() => {
        setTimeout(klaar, 4000);
      });
    });
  }

  async function spreek(tekst, audioUrl, visemeUrl) {
    const t = String(tekst || '').trim();
    if (!t || browserTts.isMuted()) return;
    unlock();
    speakClip = 'talk';
    if (lips) await lips.laad();
    const meta = visemeUrl ? await haalVisemes(visemeUrl) : null;
    if (audioUrl) {
      try {
        await speelAudio(audioUrl, meta, t);
        return;
      } catch (err) {
        console.warn('Audio afspelen mislukt, browserstem volgt', err);
      }
    }
    if (clip !== 'laugh') setClip(lips?.isKlaar() ? 'idle' : 'talk');
    startMond(null, meta, t);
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
      if (!event.stil && !event.alleenAlert) spreek(event.speak, event.audioUrl, event.visemeUrl);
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
