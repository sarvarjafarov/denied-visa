let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem('denied:muted') === '1';
} catch {
  muted = false;
}

export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  try {
    localStorage.setItem('denied:muted', m ? '1' : '0');
  } catch {
    /* storage unavailable */
  }
};

const audio = (): AudioContext | null => {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
};

/** Heavy rubber-stamp thud: low sine drop + a short noise burst. */
export const playStamp = () => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.18);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.3);

  const len = Math.floor(a.sampleRate * 0.08);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  const ng = a.createGain();
  ng.gain.value = 0.35;
  src.buffer = buf;
  src.connect(ng).connect(a.destination);
  src.start(t);
};

/** Pen scribble for each answer. */
export const playScribble = (intensity: number) => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const len = Math.floor(a.sampleRate * (0.06 + intensity * 0.05));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++)
    data[i] = (Math.random() * 2 - 1) * 0.5 * Math.sin((i / len) * Math.PI);
  const src = a.createBufferSource();
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 3000;
  const g = a.createGain();
  g.gain.value = 0.25;
  src.buffer = buf;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
};

/** Little fanfare for the rare approval. */
export const playApproved = () => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t + i * 0.1);
    g.gain.linearRampToValueAtTime(0.25, t + i * 0.1 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.1 + 0.4);
    o.connect(g).connect(a.destination);
    o.start(t + i * 0.1);
    o.stop(t + i * 0.1 + 0.45);
  });
};
