import { describe, expect, it } from "vitest";
import { roleSky } from "../lib/daytime";
import { DAWN, DUSK, daylightAt, realHour } from "./daylight";
import { zoneCoords } from "./zones";

/** Amanecer y atardecer en horas locales. */
const sun = (zone: string, day: string, utcOffset: number) => {
  const [lat, lon] = zoneCoords(zone)!;
  const date = new Date(`${day}T12:00:00Z`);
  const d = daylightAt(lat, lon, date, utcOffset * 60)!;
  return [d.rise, (d.rise + d.length) % 24];
};
const near = (got: number, h: number, m: number) =>
  expect(Math.abs(got - (h + m / 60)) * 60).toBeLessThan(5);

describe("daylightAt", () => {
  it("coincide con los horarios publicados, con 5 minutos de margen", () => {
    /* Londres en los dos solsticios de 2024. */
    const [r1, s1] = sun("Europe/London", "2024-06-20", 1);
    near(r1, 4, 43);
    near(s1, 21, 21);
    const [r2, s2] = sun("Europe/London", "2024-12-21", 0);
    near(r2, 8, 4);
    near(s2, 15, 53);
  });

  it("en el sur las estaciones se invierten y en el ecuador casi no cambian", () => {
    const len = (zone: string, day: string) => {
      const [lat, lon] = zoneCoords(zone)!;
      return daylightAt(lat, lon, new Date(`${day}T12:00:00Z`), 0)!.length;
    };
    expect(len("Australia/Sydney", "2026-12-21")).toBeGreaterThan(14);
    expect(len("Australia/Sydney", "2026-06-21")).toBeLessThan(10);
    expect(len("America/Guayaquil", "2026-06-21")).toBeCloseTo(12, 0);
  });

  it("sin amanecer (noche o día polar) da null", () => {
    const [lat, lon] = zoneCoords("Arctic/Longyearbyen")!;
    expect(daylightAt(lat, lon, new Date("2026-12-21T12:00:00Z"), 60)).toBeNull();
    expect(daylightAt(lat, lon, new Date("2026-06-21T12:00:00Z"), 120)).toBeNull();
  });
});

describe("realHour", () => {
  const winter = { rise: 6.75, length: 10 };

  it("las escenas de amanecer y atardecer caen en las horas reales", () => {
    expect(realHour(DAWN, winter)).toBeCloseTo(6.75);
    expect(realHour(DUSK, winter)).toBeCloseTo(16.75);
    expect(roleSky.it.hour).toBe(DUSK);
  });

  it("el reloj nunca retrocede, aunque el sol se oculte pasada la medianoche", () => {
    for (const day of [winter, { rise: 2.9, length: 21.2 }]) {
      let total = 0;
      for (let h = 0; h < 24; h += 0.1) {
        const step = (realHour(h + 0.1, day) - realHour(h, day) + 24) % 24;
        expect(step).toBeLessThan(1);
        total += step;
      }
      expect(total).toBeCloseTo(24);
    }
  });

  it("sin datos deja la hora como está", () => {
    expect(realHour(12.5, null)).toBe(12.5);
  });
});

describe("zoneCoords", () => {
  it("encuentra nombres nuevos, viejos y de tres partes", () => {
    expect(zoneCoords("America/Tijuana")).toEqual([32.5, -117]);
    expect(zoneCoords("Asia/Calcutta")).toEqual(zoneCoords("Asia/Kolkata"));
    expect(zoneCoords("America/Argentina/Buenos_Aires")).toEqual([-34.6, -58.4]);
  });

  it("cubre todas las zonas con ciudad que conoce el motor; UTC da null", () => {
    const zones = Intl.supportedValuesOf("timeZone").filter((z) => z.includes("/") && !z.startsWith("Etc/"));
    expect(zones.filter((z) => !zoneCoords(z))).toEqual([]);
    expect(zoneCoords("UTC")).toBeNull();
  });
});
