let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => undefined);
  }
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  delay = 0,
  vol = 0.06,
  type: OscillatorType = "sine"
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(now);
  o.stop(now + dur + 0.02);
}

export function sfxScoop() {
  tone(520, 0.08, 0, 0.05, "triangle");
  tone(640, 0.09, 0.04, 0.04, "sine");
}

export function sfxPour() {
  tone(320, 0.14, 0, 0.04, "sine");
  tone(410, 0.16, 0.06, 0.04, "sine");
}

export function sfxIce() {
  tone(1120, 0.08, 0, 0.03, "triangle");
  tone(1480, 0.1, 0.05, 0.025, "sine");
}

export function sfxWhiskTick(value: number) {
  const freq = 260 + value * 3.8;
  tone(freq, 0.045, 0, 0.028, "triangle");
}

export function sfxWhiskPerfect() {
  tone(660, 0.14, 0, 0.05, "triangle");
  tone(880, 0.2, 0.07, 0.055, "sine");
}

export function sfxDiscard() {
  tone(340, 0.11, 0, 0.045, "triangle");
  tone(220, 0.15, 0.06, 0.04, "triangle");
}

export function sfxServePerfect() {
  tone(523.25, 0.16, 0, 0.06, "triangle");
  tone(659.25, 0.18, 0.07, 0.06, "triangle");
  tone(783.99, 0.22, 0.14, 0.065, "sine");
  tone(1046.5, 0.34, 0.21, 0.07, "sine");
}

export function sfxServeOkay() {
  tone(440, 0.16, 0, 0.05, "triangle");
  tone(523.25, 0.22, 0.08, 0.05, "sine");
}

export function sfxServeMiss() {
  tone(260, 0.15, 0, 0.05, "triangle");
  tone(196, 0.24, 0.09, 0.05, "triangle");
}

export function sfxBell() {
  tone(987.77, 0.35, 0, 0.045, "sine");
  tone(1318.51, 0.4, 0.08, 0.035, "sine");
}

export function sfxDayEnd() {
  tone(523.25, 0.2, 0, 0.06, "triangle");
  tone(659.25, 0.2, 0.1, 0.06, "triangle");
  tone(783.99, 0.25, 0.2, 0.06, "triangle");
  tone(1046.5, 0.45, 0.32, 0.075, "sine");
}
