import { test, expect } from "@playwright/test";

/* El reloj del cielo se ajusta al amanecer y al atardecer del lugar
   (zona horaria del navegador) y de la fecha en que se abre la página. */
const CASES = [
  { zone: "America/Tijuana", date: "2026-12-23T20:00:00Z", dawn: "06:45", dusk: "16:48" },
  { zone: "Europe/Madrid", date: "2026-06-21T12:00:00Z", dawn: "06:45", dusk: "21:48" },
  /* Sin ciudad no hay sol que calcular: queda el día fijo. */
  { zone: "UTC", date: "2026-12-23T20:00:00Z", dawn: "06:24", dusk: "18:42" },
];
const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));

for (const c of CASES) {
  test.describe(c.zone, () => {
    test.use({ timezoneId: c.zone });
    test(`el cielo amanece y anochece a su hora en ${c.zone}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(c.date));
      await page.emulateMedia({ reducedMotion: "reduce" });
      const clock = page.locator("#reloj-cielo");
      const read = async () => minutes((await clock.textContent()) || "00:00");
      for (const [route, hour] of [["/", c.dawn], ["/servicios-it", c.dusk]]) {
        await page.goto(route);
        await expect
          .poll(async () => Math.abs((await read()) - minutes(hour)), { message: `${route} a las ${hour}` })
          .toBeLessThanOrEqual(3);
      }
    });
  });
}
