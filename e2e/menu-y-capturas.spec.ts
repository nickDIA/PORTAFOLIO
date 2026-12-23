import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  /* Cielo estático: animado puede acaparar el equipo y alargar las pruebas */
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.describe("menú móvil", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("Escape lo cierra y devuelve el foco; tocar fuera también lo cierra", async ({ page }) => {
    await page.goto("/");
    const boton = page.locator("button[aria-controls=menu-principal]");
    const lista = page.locator("#menu-principal");

    await boton.click();
    await expect(lista).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(lista).toBeHidden();
    await expect(boton).toBeFocused();

    await boton.click();
    await expect(lista).toBeVisible();
    await page.mouse.click(20, 700);
    await expect(lista).toBeHidden();

    /* El botón sigue alternando, no se cierra y reabre */
    await boton.click();
    await expect(lista).toBeVisible();
    await boton.click();
    await expect(lista).toBeHidden();
  });
});

test("la captura se amplía y se cierra con Escape, botón o fondo", async ({ page }) => {
  await page.goto("/desarrollo-web");
  const captura = page.getByRole("button", { name: /^Ampliar captura/ }).first();
  const visor = page.getByRole("dialog");

  await captura.click();
  await expect(visor).toBeVisible();
  await expect(visor.getByRole("button", { name: "Cerrar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(visor).toHaveCount(0);
  await expect(captura).toBeFocused();

  await captura.press("Enter");
  await visor.getByRole("button", { name: "Cerrar" }).click();
  await expect(visor).toHaveCount(0);

  await captura.click();
  await visor.getByRole("img").click();
  await expect(visor).toBeVisible();
  await visor.getByRole("group").click({ position: { x: 5, y: 5 } });
  await expect(visor).toHaveCount(0);
});

test.describe("captura en celular", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("se ve al menos al doble y se puede recorrer de lado", async ({ page }) => {
    await page.goto("/en/desarrollo-web");
    const captura = page.getByRole("button", { name: /^Enlarge screenshot/ }).first();
    await captura.scrollIntoViewIfNeeded();
    const antes = (await captura.boundingBox())!.width;
    await captura.click();
    const imagen = page.getByRole("dialog").getByRole("img");
    await expect.poll(async () => (await imagen.boundingBox())!.width).toBeGreaterThan(antes * 2);

    const zona = page.getByRole("dialog").getByRole("group");
    const llegaAlFinal = await zona.evaluate((el) => {
      el.scrollLeft = el.scrollWidth;
      return el.scrollLeft > 0 && el.querySelector("img")!.getBoundingClientRect().right <= innerWidth;
    });
    expect(llegaAlFinal).toBe(true);
  });
});
