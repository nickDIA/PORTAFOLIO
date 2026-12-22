/* ============================================================
   El día como sistema: cada sección declara a qué hora ocurre
   (data-hour), cuánta luz deja pasar (data-light) y qué letras
   de D-I-A están en pie (data-letters). Este módulo es la parte
   pura: paleta por hora y mezcla entre secciones. Sin DOM ni
   WebGL, para poder probarlo en jsdom.
   ============================================================ */

export type RGB = [number, number, number];

export interface Palette {
  zenith: RGB;
  mid: RGB;
  horizon: RGB;
  sun: RGB;
  face: RGB; // cara frontal de las letras
  stars: number;
  aurora: number;
  clouds: number;
}

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

const key = (
  hour: number,
  zenith: string,
  mid: string,
  horizon: string,
  sun: string,
  face: string,
  stars: number,
  aurora: number,
  clouds: number,
): [number, Palette] => [
  hour,
  {
    zenith: hex(zenith),
    mid: hex(mid),
    horizon: hex(horizon),
    sun: hex(sun),
    face: hex(face),
    stars,
    aurora,
    clouds,
  },
];

/* Fotogramas clave del día. El último repite al primero (24 h = 0 h). */
const KEYS: [number, Palette][] = [
  key(0, "#02040c", "#061428", "#0b2c40", "#9fc4dc", "#3fb8ae", 1, 0.55, 0.15),
  key(4.8, "#070c28", "#241f52", "#8a3f63", "#ff8a5c", "#150e2a", 0.7, 0, 0.5),
  key(6.4, "#141d4c", "#6b437c", "#ff9466", "#ffc07a", "#1c0f2c", 0.15, 0, 0.85),
  key(9, "#114389", "#3b7fc4", "#f3d3ac", "#ffe9c4", "#dfe9f7", 0, 0, 0.8),
  key(12.5, "#0a3584", "#2266bd", "#8fc9ea", "#fff6e0", "#f6faff", 0, 0, 0.95),
  key(16.5, "#17326f", "#77617f", "#ffb061", "#ffd08a", "#f2d9bd", 0, 0, 0.9),
  key(18.7, "#1a0f33", "#87293c", "#ff8420", "#ffb347", "#240a16", 0.05, 0, 1),
  key(20, "#070b22", "#271a44", "#6d2f4c", "#e88a5a", "#141027", 0.6, 0.1, 0.4),
  key(22, "#02040d", "#05192b", "#0a3f47", "#a9d6e6", "#4fd1c5", 1, 1, 0.1),
  key(24, "#02040c", "#061428", "#0b2c40", "#9fc4dc", "#3fb8ae", 1, 0.55, 0.15),
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: RGB, b: RGB, k: number): RGB => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];

export function paletteAt(hour: number): Palette {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
  const [h0, a] = KEYS[i];
  const [h1, b] = KEYS[i + 1];
  const k = (h - h0) / (h1 - h0);
  return {
    zenith: mix3(a.zenith, b.zenith, k),
    mid: mix3(a.mid, b.mid, k),
    horizon: mix3(a.horizon, b.horizon, k),
    sun: mix3(a.sun, b.sun, k),
    face: mix3(a.face, b.face, k),
    stars: lerp(a.stars, b.stars, k),
    aurora: lerp(a.aurora, b.aurora, k),
    clouds: lerp(a.clouds, b.clouds, k),
  };
}

/** Dirección del sol y de la luna (vector unitario) para una hora. */
export function sunAt(hour: number): { sun: RGB; moon: RGB } {
  const h = ((hour % 24) + 24) % 24;
  const arc = (from: number, span: number, side: number, high: number): RGB => {
    const k = (((h - from + 24) % 24) / span) * Math.PI;
    const s = Math.sin(k);
    /* Bajo cerca del horizonte; a mediodía sale por arriba del encuadre. */
    const up = k <= Math.PI ? s * 0.37 + s ** 4 * high : -0.35;
    const x = -Math.cos(Math.min(k, Math.PI)) * 0.42 * side;
    return [x, up, 1];
  };
  const unit = ([x, y, z]: RGB): RGB => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  };
  /* El sol nace entre la I y la A, y se oculta junto a la letra del
     capítulo; la luna sale por la derecha. Nunca detrás del texto. */
  const s = arc(5.3, 14, 1, 0.4);
  const dawn = Math.max(0, 1 - Math.abs(h - 6.4) / 2);
  const dusk = Math.max(0, 1 - Math.abs(h - 18.7) / 2.4);
  const x = s[0] * (1 - dawn) * (1 - dusk) + 0.125 * dawn + 0.13 * dusk;
  return { sun: unit([x, s[1], 1]), moon: unit(arc(19.2, 11, -0.64, 0.1)) };
}

export interface Marker {
  top: number; // px desde el inicio del documento
  bottom: number;
  hour: number;
  light: number;
  letters: string; // subconjunto de "DIA"
}

export interface Scene {
  hour: number;
  light: number;
  rise: RGB; // cuánto sobresale cada letra: D, I, A
  /** letra sola del capítulo dominante, o null si están las tres / ninguna */
  solo: number | null;
}

const risesOf = (letters: string): RGB => [
  letters.includes("D") ? 1 : 0,
  letters.includes("I") ? 1 : 0,
  letters.includes("A") ? 1 : 0,
];

const soloOf = (letters: string): number | null =>
  letters.length === 1 ? "DIA".indexOf(letters) : null;

/**
 * Escena para una posición de scroll. Cada sección "sostiene" su hora
 * mientras el centro de la pantalla está dentro de ella; entre dos
 * secciones se interpola. Las de lectura (light < 0.6) oscurecen el
 * cielo un poco antes de entrar, para que el texto nunca pelee con él.
 */
export function sceneAt(markers: Marker[], scrollY: number, vh: number): Scene {
  if (markers.length === 0) {
    return { hour: 12.5, light: 0.3, rise: [0, 0, 0], solo: null };
  }
  const c = scrollY + vh / 2;
  const spans = markers.map((m) => {
    const lead = m.light < 0.6 ? vh * 0.28 : 0;
    const a = m.top + vh / 2 - lead - (m.light < 0.6 ? vh / 2 : 0);
    const b = m.bottom - vh / 2 + lead + (m.light < 0.6 ? vh / 2 : 0);
    return a <= b ? [a, b] : [(a + b) / 2, (a + b) / 2];
  });
  let i = markers.length - 1;
  for (let j = 0; j < markers.length; j++) {
    if (c <= spans[j][1]) {
      i = j;
      break;
    }
  }
  const cur = markers[i];
  const inside = c >= spans[i][0] || i === 0 || c > spans[i][1];
  if (inside) {
    return {
      hour: cur.hour,
      light: cur.light,
      rise: risesOf(cur.letters),
      solo: soloOf(cur.letters),
    };
  }
  const prev = markers[i - 1];
  const from = spans[i - 1][1];
  const gap = Math.max(1, spans[i][0] - from);
  const k = Math.min(1, Math.max(0, (c - from) / gap));
  const s = k * k * (3 - 2 * k);
  /* Siempre hacia adelante: del final de la noche al amanecer siguiente. */
  const next = cur.hour < prev.hour ? cur.hour + 24 : cur.hour;
  return {
    hour: lerp(prev.hour, next, s) % 24,
    light: lerp(prev.light, cur.light, s),
    rise: mix3(risesOf(prev.letters), risesOf(cur.letters), s),
    solo: k < 0.5 ? soloOf(prev.letters) : soloOf(cur.letters),
  };
}

export function formatHour(hour: number): string {
  const total = Math.round((((hour % 24) + 24) % 24) * 60) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
