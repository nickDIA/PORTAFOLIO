import { test, expect } from "@playwright/test";

/* Al bajar, el menú se vuelve sólido (los títulos se leían detrás) y el
   botón del copiloto se reduce a un ícono sin perder su nombre accesible. */
test("al bajar, el menú es sólido y el copiloto se reduce a un ícono", async ({ page }) => {
  /* Cielo estático: animado puede acaparar el equipo y alargar la transición */
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const fondo = page.locator("header > div[aria-hidden]");
  const boton = page.getByRole("button", { name: "Copiloto IA" });

  await expect(fondo).toHaveCSS("opacity", "0");
  expect((await boton.boundingBox())!.width).toBeGreaterThan(100);

  await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
  await expect(fondo).toHaveCSS("opacity", "1");
  await expect.poll(async () => (await boton.boundingBox())!.width).toBeLessThanOrEqual(48);
  await expect(boton).toBeVisible();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(fondo).toHaveCSS("opacity", "0");
  await expect.poll(async () => (await boton.boundingBox())!.width).toBeGreaterThan(100);
});
