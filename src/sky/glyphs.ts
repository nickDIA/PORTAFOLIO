/* ============================================================
   Textura de D, I y A como campo de distancia: cada texel dice
   qué tan lejos está del borde (0.5 = justo en él). Se calcula
   una vez al cargar, a partir de la tipografía ya disponible.
   ============================================================ */

export const TEX_W = 2048;
export const TEX_H = 512;
export const CELL_W = 682;
export const PAD = 24; // margen y alcance de la distancia, en texels
export const CAP_H = TEX_H - PAD * 2;

const FAR = 1e10;

/** Distancia al cuadrado en una línea (Felzenszwalb y Huttenlocher). */
function edt1d(
  grid: Float32Array, offset: number, stride: number, n: number,
  f: Float64Array, v: Uint16Array, z: Float64Array,
) {
  for (let q = 0; q < n; q++) f[q] = grid[offset + q * stride];
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 1, k = 0; q < n; q++) {
    let s: number;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const d = q - v[k];
    grid[offset + q * stride] = f[v[k]] + d * d;
  }
}

function edt(grid: Float32Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const v = new Uint16Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}

/** Cobertura (0–255) → distancia al borde (0–255, 128 = borde, más = dentro). */
export function distanceField(alpha: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Float32Array(w * h);
  const inn = new Float32Array(w * h);
  for (let i = 0; i < alpha.length; i++) {
    const a = alpha[i] / 255;
    out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  edt(out, w, h);
  edt(inn, w, h);
  const sdf = new Uint8Array(w * h);
  for (let i = 0; i < sdf.length; i++) {
    const d = Math.sqrt(inn[i]) - Math.sqrt(out[i]);
    sdf[i] = Math.round(255 * Math.min(1, Math.max(0, 0.5 + d / (2 * PAD))));
  }
  return sdf;
}

/** Dibuja las tres letras; devuelve la textura y el ancho de cada una. */
export function drawLetters(font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.font = font;
  const cap = ctx.measureText("I").actualBoundingBoxAscent || 69;
  const scale = CAP_H / cap;
  const max = CELL_W - PAD * 2 - 2;
  const widths = ["D", "I", "A"].map((ch, i) => {
    const m = ctx.measureText(ch);
    const natural = (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) * scale;
    const w = Math.min(natural, max);
    const sx = (scale * w) / natural;
    ctx.save();
    ctx.translate(
      i * CELL_W + CELL_W / 2 - w / 2 + m.actualBoundingBoxLeft * sx,
      TEX_H - PAD,
    );
    ctx.scale(sx, scale);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    return w / CAP_H;
  }) as [number, number, number];

  const rgba = ctx.getImageData(0, 0, TEX_W, TEX_H).data;
  const alpha = new Uint8Array(TEX_W * TEX_H);
  /* WebGL lee de abajo hacia arriba: se voltea aquí. */
  for (let y = 0; y < TEX_H; y++)
    for (let x = 0; x < TEX_W; x++)
      alpha[(TEX_H - 1 - y) * TEX_W + x] = rgba[(y * TEX_W + x) * 4 + 3];
  return { widths, field: distanceField(alpha, TEX_W, TEX_H) };
}
