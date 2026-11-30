/**
 * Nederlandse stem via de browser (speechSynthesis). Werkt in Chrome op Android na een tik.
 * Optioneel: een betere stem later via een eigen TTS-dienst (niet in de publieke testpagina).
 */

export function createTTS({ lang = 'nl-NL' } = {}) {
  let muted = false;
  let unlocked = false;
  let current = null;
  const listeners = { start: [], end: [] };

  function on(event, fn) {
    listeners[event]?.push(fn);
    return () => {
      const lijst = listeners[event];
      if (!lijst) return;
      const i = lijst.indexOf(fn);
      if (i >= 0) lijst.splice(i, 1);
    };
  }

  function fire(event, payload) {
    (listeners[event] || []).forEach((fn) => fn(payload));
  }

  function beschikbaar() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  function kiesStem() {
    if (!beschikbaar()) return null;
    const stemmen = window.speechSynthesis.getVoices() || [];
    const nl = stemmen.filter((v) => /^nl\b/i.test(v.lang) || /nederlands|dutch/i.test(v.name));
    const voorkeur = nl.find((v) => /google|nl-NL|nederlands/i.test(`${v.name} ${v.lang}`));
    return voorkeur || nl[0] || null;
  }

  function unlock() {
    if (!beschikbaar()) return false;
    unlocked = true;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.rate = 1;
      u.lang = lang;
      const stem = kiesStem();
      if (stem) u.voice = stem;
      window.speechSynthesis.speak(u);
      window.speechSynthesis.cancel();
    } catch {
      /* eerste tik is genoeg */
    }
    // Android laadt stemmen soms pas na getVoices/voiceschanged
    window.speechSynthesis.getVoices();
    return true;
  }

  function cancel() {
    current = null;
    if (beschikbaar()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* negeren */
      }
    }
    fire('end', { cancelled: true });
  }

  function setMuted(waarde) {
    muted = Boolean(waarde);
    if (muted) cancel();
    return muted;
  }

  function speak(tekst, { onend } = {}) {
    const t = String(tekst || '').replace(/\s+/g, ' ').trim();
    if (!t || muted) {
      onend?.();
      fire('end', { skipped: true });
      return false;
    }
    if (!beschikbaar()) {
      onend?.();
      fire('end', { skipped: true, reason: 'geen-tts' });
      return false;
    }
    if (!unlocked) unlock();
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* negeren */
    }
    const u = new SpeechSynthesisUtterance(t);
    u.lang = lang;
    u.rate = 0.94;
    u.pitch = 0.92;
    u.volume = 1;
    const stem = kiesStem();
    if (stem) {
      u.voice = stem;
      if (stem.lang) u.lang = stem.lang;
    }
    u.onboundary = (ev) => {
      fire('boundary', {
        name: ev.name,
        charIndex: ev.charIndex,
        elapsed: ev.elapsedTime,
        text: t,
      });
    };
    u.onstart = () => fire('start', { text: t });
    u.onend = () => {
      if (current === u) current = null;
      onend?.();
      fire('end', { text: t });
    };
    u.onerror = () => {
      if (current === u) current = null;
      onend?.();
      fire('end', { text: t, error: true });
    };
    current = u;
    // Kleine vertraging helpt op Android Chrome na cancel()
    setTimeout(() => {
      if (current !== u || muted) return;
      window.speechSynthesis.speak(u);
    }, 40);
    return true;
  }

  if (beschikbaar()) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }

  return {
    unlock,
    speak,
    cancel,
    setMuted,
    isMuted: () => muted,
    isUnlocked: () => unlocked,
    getVoiceName: () => kiesStem()?.name || (beschikbaar() ? 'standaardstem' : 'geen stem'),
    beschikbaar,
    on,
  };
}

/** Korte meldingsgeluiden via Web Audio, geen bestanden nodig. */
export function createSounds() {
  let ctx = null;
  let unlocked = false;

  function ac() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  async function unlock() {
    const c = ac();
    if (!c) return false;
    try {
      if (c.state === 'suspended') await c.resume();
    } catch {
      /* negeren */
    }
    unlocked = c.state === 'running';
    return unlocked;
  }

  function piep({ freq = 440, dur = 0.12, type = 'sine', gain = 0.08, at = 0, slideTo }) {
    const c = ac();
    if (!c || !unlocked) return;
    const t0 = c.currentTime + at;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function gift() {
    piep({ freq: 392, dur: 0.12, gain: 0.07, at: 0 });
    piep({ freq: 494, dur: 0.12, gain: 0.07, at: 0.1 });
    piep({ freq: 587, dur: 0.18, gain: 0.08, at: 0.2 });
    piep({ freq: 784, dur: 0.28, gain: 0.07, at: 0.32 });
  }

  function follow() {
    piep({ freq: 523, dur: 0.14, gain: 0.07, at: 0 });
    piep({ freq: 659, dur: 0.22, gain: 0.08, at: 0.12 });
  }

  function like() {
    piep({ freq: 660, dur: 0.1, gain: 0.05, type: 'triangle' });
  }

  return { unlock, gift, follow, like };
}
