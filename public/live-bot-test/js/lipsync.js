/**
 * Mondanimatie op de huidige idle-video, gestuurd door echte TTS-audio:
 * visemes of woordgrenzen + volume (AnalyserNode), met losse mondvormen.
 * Geen generieke praat-loop.
 */

const VISEME = {
  0: { o: 0, w: 0.4 },
  1: { o: 0.68, w: 0.52 },
  2: { o: 0.95, w: 0.55 },
  3: { o: 0.78, w: 0.22 },
  4: { o: 0.52, w: 0.5 },
  5: { o: 0.42, w: 0.45 },
  6: { o: 0.36, w: 0.88 },
  7: { o: 0.4, w: 0.12 },
  8: { o: 0.58, w: 0.2 },
  9: { o: 0.82, w: 0.4 },
  10: { o: 0.62, w: 0.3 },
  11: { o: 0.72, w: 0.55 },
  12: { o: 0.28, w: 0.45 },
  13: { o: 0.32, w: 0.4 },
  14: { o: 0.36, w: 0.5 },
  15: { o: 0.26, w: 0.72 },
  16: { o: 0.36, w: 0.28 },
  17: { o: 0.3, w: 0.55 },
  18: { o: 0.28, w: 0.55 },
  19: { o: 0.2, w: 0.5 },
  20: { o: 0.2, w: 0.45 },
  21: { o: 0.02, w: 0.45 },
};

/** Ruwe Nederlandse klanken naar mondvorm, als er geen officiële visemes zijn. */
export function visemesUitTekst(tekst, duurSec) {
  const t = String(tekst || '').toLowerCase();
  if (!t || !(duurSec > 0)) return [];
  const tokens = [];
  const re = /aa|ee|oo|uu|ie|ei|ij|eu|oe|ou|au|ui|ch|sz|[a-zà-ÿ]|[^a-zà-ÿ\s]/gi;
  let m;
  const src = t.replace(/\s+/g, ' ');
  while ((m = re.exec(src))) {
    const raw = m[0].toLowerCase();
    if (raw === ' ') continue;
    let o = 0.2;
    let w = 0.45;
    if (/^(p|b|m)$/.test(raw)) { o = 0.02; w = 0.45; }
    else if (/^(aa|a)$/.test(raw)) { o = 0.9; w = 0.55; }
    else if (/^(oo|o)$/.test(raw)) { o = 0.62; w = 0.2; }
    else if (/^(oe|ou|au|u|uu)$/.test(raw)) { o = 0.45; w = 0.15; }
    else if (/^(ie|i|ij|ei|y)$/.test(raw)) { o = 0.34; w = 0.85; }
    else if (/^(ee|e|eu)$/.test(raw)) { o = 0.5; w = 0.55; }
    else if (/^(f|v|w)$/.test(raw)) { o = 0.28; w = 0.55; }
    else if (/^(s|z|c)$/.test(raw)) { o = 0.26; w = 0.7; }
    else if (/^ch$/.test(raw)) { o = 0.3; w = 0.35; }
    else if (/^[.!?…,;:]$/.test(raw)) { o = 0; w = 0.4; }
    else if (/^[0-9]$/.test(raw)) { o = 0.45; w = 0.5; }
    tokens.push({ o, w, len: raw.length });
  }
  if (!tokens.length) return [{ t: 0, o: 0.4, w: 0.5 }];
  const gewicht = tokens.reduce((s, x) => s + x.len, 0);
  const uit = [];
  let acc = 0;
  for (const tok of tokens) {
    uit.push({ t: (acc / gewicht) * duurSec, o: tok.o, w: tok.w });
    acc += tok.len;
  }
  uit.push({ t: duurSec, o: 0, w: 0.4 });
  return uit;
}

function objectFitCover(cw, ch, vw, vh, posX = 0.5, posY = 0.18) {
  const scale = Math.max(cw / vw, ch / vh);
  const dw = vw * scale;
  const dh = vh * scale;
  const dx = posX * (cw - dw);
  const dy = posY * (ch - dh);
  return { dx, dy, dw, dh };
}

function vormGewicht(openness, width) {
  const o = Math.max(0, Math.min(1, openness));
  const w = Math.max(0, Math.min(1, width));
  let mid = 0;
  let open = 0;
  let wide = 0;
  if (o < 0.08) return { mid, open, wide };
  if (o < 0.45) {
    mid = (o - 0.08) / 0.37;
  } else if (o < 0.8) {
    const k = (o - 0.45) / 0.35;
    mid = 1 - k;
    open = k;
  } else {
    open = 1;
  }
  // Tanden/lachen-vorm alleen bij brede visemes (ie/ee), niet bij een gewone open A.
  if (w > 0.66) {
    const k = (w - 0.66) / 0.34;
    wide = Math.min(1, (open * 0.65 + mid * 0.2) * k);
    open *= 1 - k * 0.55;
    mid *= 1 - k * 0.2;
  } else if (w < 0.3) {
    const k = (0.3 - w) / 0.3;
    open = Math.min(1, open + mid * 0.35 * k);
    mid *= 1 - k * 0.2;
  }
  return { mid, open, wide };
}

function rmsVanAnalyser(analyser, buf) {
  analyser.getByteTimeDomainData(buf);
  let som = 0;
  for (let i = 0; i < buf.length; i += 1) {
    const x = (buf[i] - 128) / 128;
    som += x * x;
  }
  return Math.sqrt(som / buf.length);
}

function waardeOpTijd(lijst, t, veldO = 'o', veldW = 'w') {
  if (!lijst?.length) return null;
  let i = 0;
  while (i + 1 < lijst.length && lijst[i + 1].t <= t) i += 1;
  const cur = lijst[i];
  const nxt = lijst[i + 1];
  if (!nxt || nxt.t <= cur.t) {
    return { o: cur[veldO] ?? VISEME[cur.id]?.o ?? 0, w: cur[veldW] ?? VISEME[cur.id]?.w ?? 0.45 };
  }
  // houd de huidige viseme tot vlak voor de volgende (snelle transities)
  const span = nxt.t - cur.t;
  const fade = Math.min(0.04, span * 0.35);
  const lokale = t - cur.t;
  let mix = 0;
  if (lokale > span - fade && fade > 0) mix = (lokale - (span - fade)) / fade;
  const a = { o: cur[veldO] ?? VISEME[cur.id]?.o ?? 0, w: cur[veldW] ?? VISEME[cur.id]?.w ?? 0.45 };
  const b = { o: nxt[veldO] ?? VISEME[nxt.id]?.o ?? 0, w: nxt[veldW] ?? VISEME[nxt.id]?.w ?? 0.45 };
  return { o: a.o + (b.o - a.o) * mix, w: a.w + (b.w - a.w) * mix };
}

function normaliseerVisemes(raw) {
  if (!Array.isArray(raw) || !raw.length) return [];
  return raw.map((v) => {
    if (v && typeof v.o === 'number') return { t: Number(v.t) || 0, o: v.o, w: v.w ?? 0.45 };
    const id = Number(v.id) || 0;
    const vorm = VISEME[id] || VISEME[0];
    return { t: Number(v.t) || 0, o: vorm.o, w: vorm.w, id };
  }).sort((a, b) => a.t - b.t);
}

function visemesUitWoorden(words, tekst, duur) {
  if (!Array.isArray(words) || !words.length) {
    return visemesUitTekst(tekst, duur || 2);
  }
  const uit = [];
  for (const w of words) {
    const start = Number(w.t) || 0;
    const d = Math.max(0.05, Number(w.d) || 0.16);
    const stuk = visemesUitTekst(w.part || '', d);
    for (const v of stuk) uit.push({ t: start + v.t, o: v.o, w: v.w });
    uit.push({ t: start + d, o: 0, w: 0.4 });
  }
  return uit;
}

export function createLipSync({ wrap, getVideo, assetBase }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'rico-lips';
  canvas.id = 'ov-lips';
  canvas.setAttribute('aria-hidden', 'true');
  wrap?.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });

  const state = {
    klaar: false,
    speaking: false,
    lachen: false,
    envelope: 0,
    width: 0.45,
    analyser: null,
    audioEl: null,
    visemes: [],
    startAt: 0,
    duur: 0,
    text: '',
    buf: null,
    meta: null,
    shapes: { mid: null, open: null, wide: null },
    raf: 0,
  };

  function assetUrl(file) {
    const b = String(assetBase || '.').replace(/\/$/, '');
    return `${b}/${file}`;
  }

  function laadBeeld(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Mondbeeld ontbreekt: ${src}`));
      img.src = src;
    });
  }

  async function laad() {
    if (state.klaar) return true;
    try {
      const res = await fetch(assetUrl('rico-mouth.json'));
      if (!res.ok) throw new Error('geen mond-metadata');
      state.meta = await res.json();
      const shapes = state.meta.shapes || {};
      const [mid, open, wide] = await Promise.all([
        laadBeeld(assetUrl(shapes.mid || 'rico-mouth-mid.png')),
        laadBeeld(assetUrl(shapes.open || 'rico-mouth-open.png')),
        laadBeeld(assetUrl(shapes.wide || 'rico-mouth-wide.png')),
      ]);
      state.shapes = { mid, open, wide };
      state.klaar = true;
      return true;
    } catch (err) {
      console.warn('Lip-sync beelden niet geladen:', err.message || err);
      state.klaar = false;
      return false;
    }
  }

  function pasCanvasAan() {
    const r = wrap?.getBoundingClientRect?.() || { width: 0, height: 0 };
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    return { w: tw, h: th, dpr };
  }

  function teken() {
    const { w, h } = pasCanvasAan();
    ctx.clearRect(0, 0, w, h);
    if (!state.klaar || state.lachen || state.envelope < 0.02) return;
    const video = getVideo?.();
    const vw = video?.videoWidth || state.meta.videoWidth || 1080;
    const vh = video?.videoHeight || state.meta.videoHeight || 1920;
    const fit = objectFitCover(w, h, vw, vh, 0.5, 0.18);
    const patch = state.meta.patch;
    const anchor = state.meta.anchor || [635, 750];
    const sx = fit.dw / vw;
    const sy = fit.dh / vh;
    const dx = fit.dx + (anchor[0] + patch.dx) * sx;
    const dy = fit.dy + (anchor[1] + patch.dy) * sy;
    const dw = patch.w * sx;
    const dh = patch.h * sy;
    const gewicht = vormGewicht(state.envelope, state.width);
    const extraY = 1 + state.envelope * 0.06;
    const destY = dy - (dh * (extraY - 1)) * 0.15;
    const destH = dh * extraY;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (const naam of ['mid', 'open', 'wide']) {
      const a = gewicht[naam];
      const img = state.shapes[naam];
      if (!img || a < 0.02) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(img, dx, destY, dw, destH);
    }
    ctx.restore();
  }

  function huidigeTijd() {
    if (state.audioEl && Number.isFinite(state.audioEl.currentTime)) return state.audioEl.currentTime;
    if (state.startAt) return Math.max(0, (performance.now() - state.startAt) / 1000);
    return 0;
  }

  function doelVorm() {
    const t = huidigeTijd();
    const vis = waardeOpTijd(state.visemes, t);
    let doelO = vis ? vis.o : 0;
    let doelW = vis ? vis.w : 0.45;
    if (state.analyser && state.buf) {
      const rms = rmsVanAnalyser(state.analyser, state.buf);
      const energie = Math.max(0, Math.min(1, (rms - 0.018) / 0.11));
      if (vis) {
        // Visemes zijn leidend (ook als de Analyser in headless/OBS bijna 0 is).
        // Volume dempt alleen als het echt stil is tijdens een open viseme.
        if (energie < 0.04 && doelO > 0.12) doelO *= 0.55 + 0.45 * (energie / 0.04);
      } else {
        doelO = energie;
        doelW = 0.42 + energie * 0.22;
      }
    }
    return { o: doelO, w: doelW };
  }

  function tick() {
    state.raf = requestAnimationFrame(tick);
    const doel = (state.speaking && !state.lachen) ? doelVorm() : { o: 0, w: state.width };
    const up = doel.o > state.envelope;
    const k = up ? 0.55 : 0.22;
    state.envelope += (doel.o - state.envelope) * k;
    state.width += (doel.w - state.width) * 0.35;
    if (state.envelope < 0.008) state.envelope = 0;
    teken();
  }

  function startLoop() {
    if (!state.raf) state.raf = requestAnimationFrame(tick);
  }

  function start({ analyser = null, audioEl = null, visemes = [], words = [], text = '', duration = 0 } = {}) {
    state.analyser = analyser;
    state.audioEl = audioEl || null;
    state.text = text || '';
    state.duur = duration || audioEl?.duration || 0;
    state.buf = analyser ? new Uint8Array(analyser.fftSize) : null;
    const genormeerd = normaliseerVisemes(visemes);
    if (genormeerd.length) state.visemes = genormeerd;
    else state.visemes = visemesUitWoorden(words, text, state.duur);
    state.speaking = true;
    state.startAt = performance.now();
    startLoop();
  }

  function stop() {
    state.speaking = false;
    state.analyser = null;
    state.audioEl = null;
    state.visemes = [];
  }

  function setLachen(aan) {
    state.lachen = Boolean(aan);
    if (state.lachen) {
      state.envelope = 0;
      const { w, h } = pasCanvasAan();
      ctx.clearRect(0, 0, w, h);
    }
  }

  function destroy() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    canvas.remove();
  }

  startLoop();

  return {
    laad,
    start,
    stop,
    setLachen,
    destroy,
    canvas,
    isKlaar: () => state.klaar,
    envelope: () => state.envelope,
  };
}
