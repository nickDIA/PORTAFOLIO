import { describe, expect, it } from "vitest";
import { formatHour, paletteAt, sceneAt, sunAt, type Marker } from "./timeline";

const VH = 800;
/* Hero (letras DIA) → capítulo D → lectura → cierre al amanecer. */
const day: Marker[] = [
  { top: 0, bottom: 800, hour: 6.4, light: 1, letters: "DIA" },
  { top: 800, bottom: 1800, hour: 12.5, light: 1, letters: "D" },
  { top: 1800, bottom: 4200, hour: 22, light: 0, letters: "" },
  { top: 4200, bottom: 5000, hour: 6.4, light: 1, letters: "DIA" },
];

describe("sceneAt", () => {
  it("sostiene la hora y las letras de la sección en pantalla", () => {
    expect(sceneAt(day, 0, VH)).toEqual({
      hour: 6.4, light: 1, rise: [1, 1, 1], solo: null,
    });
    expect(sceneAt(day, 800, VH)).toMatchObject({ hour: 12.5, rise: [1, 0, 0], solo: 0 });
    expect(sceneAt(day, 4200, VH)).toMatchObject({ hour: 6.4, rise: [1, 1, 1] });
  });

  it("entre dos secciones interpola la hora", () => {
    const { hour } = sceneAt(day, 400, VH);
    expect(hour).toBeGreaterThan(6.4);
    expect(hour).toBeLessThan(12.5);
  });

  it("de la noche al amanecer avanza por la medianoche, no retrocede", () => {
    const hours = Array.from({ length: 60 }, (_, i) => sceneAt(day, 3000 + i * 20, VH).hour);
    expect(hours.every((h) => h >= 22 || h <= 6.4)).toBe(true);
  });

  it("mientras se lee, el cielo está totalmente atenuado", () => {
    for (let y = 1900; y <= 3400; y += 100) expect(sceneAt(day, y, VH).light).toBe(0);
  });

  it("sin secciones (404) da una escena neutra", () => {
    expect(sceneAt([], 0, VH).rise).toEqual([0, 0, 0]);
  });
});

describe("paletteAt y sunAt", () => {
  it("todas las horas dan colores válidos y la medianoche es continua", () => {
    for (let h = 0; h <= 24; h += 0.25) {
      const p = paletteAt(h);
      for (const v of [...p.zenith, ...p.mid, ...p.horizon, ...p.sun, ...p.face]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
    expect(paletteAt(24)).toEqual(paletteAt(0));
  });

  it("de día hay sol y no luna; de noche, al revés; siempre unitarios", () => {
    expect(sunAt(12.5).sun[1]).toBeGreaterThan(0);
    expect(sunAt(12.5).moon[1]).toBeLessThan(0);
    expect(sunAt(22).sun[1]).toBeLessThan(0);
    expect(sunAt(22).moon[1]).toBeGreaterThan(0);
    for (let h = 0; h < 24; h++) {
      expect(Math.hypot(...sunAt(h).sun)).toBeCloseTo(1);
      expect(Math.hypot(...sunAt(h).moon)).toBeCloseTo(1);
    }
  });
});

it("formatHour escribe el reloj del encabezado", () => {
  expect(formatHour(6.4)).toBe("06:24");
  expect(formatHour(18.7)).toBe("18:42");
  expect(formatHour(23.9999)).toBe("00:00");
});
