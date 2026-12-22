import { expect, it } from "vitest";
import { distanceField, PAD } from "./glyphs";

it("distanceField: 128 en el borde, más dentro y menos fuera, de forma lineal", () => {
  const w = 120;
  const h = 4;
  const alpha = new Uint8Array(w * h).map((_, i) => (i % w >= 60 ? 255 : 0));
  const f = distanceField(alpha, w, h);
  const texel = 255 / (2 * PAD);
  expect(f[60] - f[59]).toBeGreaterThan(0);
  expect((f[60] + f[59]) / 2).toBeCloseTo(127.5, 0);
  expect(Math.abs(f[70] - f[65] - 5 * texel)).toBeLessThan(1.5);
  expect(f[0]).toBe(0);
  expect(f[119]).toBe(255);
});
