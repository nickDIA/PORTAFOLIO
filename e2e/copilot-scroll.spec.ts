import { expect, test, type Page } from "@playwright/test";

/* El chat flota sobre una página larga: al usarlo solo debe moverse la
   conversación. La conversación se siembra en sessionStorage, sin red. */

const CLAVE = "copiloto-conversacion";
const largo = Array.from({ length: 12 }, (_, i) => ({
  role: i % 2 ? "assistant" : "user",
  content: `Mensaje ${i}. ${"Texto de relleno para que haya scroll. ".repeat(4)}`,
}));

async function abrirChat(page: Page, mensajes: unknown[]) {
  await page.addInitScript(
    ([k, v]) => sessionStorage.setItem(k, v),
    [CLAVE, JSON.stringify(mensajes)],
  );
  await page.goto("/desarrollo-web");
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
  await page.getByRole("button", { name: "Copiloto IA" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

const paginaY = (page: Page) => page.evaluate(() => window.scrollY);
const log = (page: Page) => page.getByRole("log");
const hastaElFondo = (page: Page) =>
  log(page).evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);

async function rueda(page: Page, selector: string, dy: number) {
  await page.locator(selector).hover();
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(400); // el scroll suave de la página tarda en asentarse
}

test("al abrir el chat se ve el último mensaje", async ({ page }) => {
  await abrirChat(page, largo);
  await expect.poll(() => hastaElFondo(page)).toBeLessThan(4);
});

for (const [caso, mensajes] of [
  ["conversación larga", largo],
  ["chat vacío", []],
] as const) {
  test(`la rueda sobre el chat no mueve la página: ${caso}`, async ({ page }) => {
    await abrirChat(page, [...mensajes]);
    const antes = await paginaY(page);
    for (const zona of ["[role=log]", "#copiloto-panel h2", "#copiloto-panel input"]) {
      await rueda(page, zona, 500);
      await rueda(page, zona, -500);
      await rueda(page, zona, -500);
      expect(await paginaY(page), zona).toBe(antes);
    }
  });
}

test("fuera del chat la página se sigue moviendo", async ({ page }) => {
  await abrirChat(page, largo);
  const antes = await paginaY(page);
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => paginaY(page)).toBeGreaterThan(antes);
});

test("mientras responde, respeta a quien sube a leer y conserva el foco", async ({ page }) => {
  await abrirChat(page, largo);
  /* Respuesta controlada: cada llamada a window.emitir manda un fragmento */
  await page.evaluate(() => {
    const enc = new TextEncoder();
    const w = window as unknown as { emitir: (t: string) => void; cerrar: () => void };
    window.fetch = async () =>
      new Response(
        new ReadableStream({
          start(c) {
            w.emitir = (text) =>
              c.enqueue(
                enc.encode(
                  `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\r\n\r\n`,
                ),
              );
            w.cerrar = () => c.close();
          },
        }),
      );
  });
  const emitir = (t: string) =>
    page.evaluate((x) => (window as unknown as { emitir: (t: string) => void }).emitir(x), t);
  const input = page.locator("#copiloto-panel input");
  await input.fill("Hola");
  await input.press("Enter");

  await emitir("Primer fragmento. ".repeat(20));
  await expect(log(page)).toContainText("Primer fragmento");
  await expect.poll(() => hastaElFondo(page)).toBeLessThan(4);
  await expect(input).toBeFocused();

  await rueda(page, "[role=log]", -200);
  const leyendo = await log(page).evaluate((el) => el.scrollTop);
  await emitir("Segundo fragmento. ".repeat(20));
  await expect(log(page)).toContainText("Segundo fragmento");
  expect(await log(page).evaluate((el) => el.scrollTop)).toBe(leyendo);

  await page.evaluate(() => (window as unknown as { cerrar: () => void }).cerrar());
});

test.describe("en un celular", () => {
  test.use({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });

  for (const [caso, mensajes] of [
    ["conversación larga", largo],
    ["chat vacío", []],
  ] as const) {
    test(`deslizar el dedo sobre el chat no mueve la página: ${caso}`, async ({ page }) => {
      await abrirChat(page, [...mensajes]);
      const cdp = await page.context().newCDPSession(page);
      const deslizar = async (x: number, y: number, dy: number) => {
        const toque = (type: "touchStart" | "touchMove" | "touchEnd", d = 0) =>
          cdp.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: type === "touchEnd" ? [] : [{ x, y: y + d }],
          });
        await toque("touchStart");
        for (let i = 1; i <= 8; i++) {
          await toque("touchMove", (dy * i) / 8);
          await page.waitForTimeout(16);
        }
        await toque("touchEnd");
        await page.waitForTimeout(400);
      };
      const antes = await paginaY(page);
      for (const zona of ["[role=log]", "#copiloto-panel h2", "#copiloto-panel form"]) {
        const caja = (await page.locator(zona).boundingBox())!;
        const x = caja.x + caja.width / 2;
        const y = caja.y + caja.height / 2;
        for (const d of [150, 150, -150, -150]) await deslizar(x, y, d);
        expect(await paginaY(page), zona).toBe(antes);
      }
      /* Control: el mismo gesto fuera del chat sí mueve la página */
      await deslizar(180, 120, -100);
      expect(await paginaY(page)).toBeGreaterThan(antes);
    });
  }
});
