import { test, expect, type Page } from "@playwright/test";

/* ============================================================
   Contraste REAL del texto sobre el cielo.
   ------------------------------------------------------------
   axe calcula el contraste con los fondos CSS y no ve el lienzo
   WebGL. Aquí se mide con píxeles: se fotografía la página con
   el texto transparente y se compara el color de cada renglón
   con lo que de verdad tiene detrás. Con reduced-motion el cielo
   es estático, así que la medición es repetible.
   ============================================================ */

const VIEWPORTS = [
  { name: "móvil", width: 390, height: 844 },
  { name: "escritorio", width: 1280, height: 800 },
];
const ROUTES = ["/", "/desarrollo-web", "/servicios-it", "/ia-automatizacion", "/sobre-mi"];

/** Renglones ilegibles en la posición de scroll actual. */
async function unreadable(page: Page): Promise<string[]> {
  const lines = await page.evaluate(() => {
    const out: { x: number; y: number; w: number; h: number; color: string; min: number; text: string }[] = [];
    const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement!;
      if (!node.textContent!.trim() || el.closest("svg, .sr-only")) continue;
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        /* Bajo el encabezado fijo el texto se desvanece a propósito. */
        if (r.top < 110 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || r.width < 4) continue;
        out.push({ x: r.left, y: r.top, w: r.width, h: r.height, color: cs.color, min: large ? 3 : 4.5, text: node.textContent!.trim().slice(0, 40) });
      }
    }
    return out;
  });

  const hide = await page.addStyleTag({
    content: "main *{color:transparent!important;transition:none!important}",
  });
  const png = (await page.screenshot()).toString("base64");
  await hide.evaluate((el) => (el as HTMLElement).remove());

  return page.evaluate(
    async ({ png, lines }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.width;
      cv.height = img.height;
      const ctx = cv.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const lin = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      const lum = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const bad: string[] = [];
      for (const l of lines) {
        /* Color exacto del texto, sea cual sea su notación CSS. */
        const one = document.createElement("canvas").getContext("2d")!;
        one.fillStyle = l.color;
        one.fillRect(0, 0, 1, 1);
        const [r, g, b] = one.getImageData(0, 0, 1, 1).data;
        const fg = lum(r, g, b);
        const d = ctx.getImageData(l.x, l.y, Math.max(1, l.w), Math.max(1, l.h)).data;
        const ratios: number[] = [];
        for (let i = 0; i < d.length; i += 16) {
          const bg = lum(d[i], d[i + 1], d[i + 2]);
          ratios.push((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
        }
        ratios.sort((a, z) => a - z);
        /* Percentil 5: tolera un destello suelto del agua, no una zona clara. */
        const p5 = ratios[Math.floor(ratios.length * 0.05)];
        if (p5 < l.min) bad.push(`«${l.text}» ${p5.toFixed(2)}:1 (mínimo ${l.min})`);
      }
      return bad;
    },
    { png, lines },
  );
}

for (const vp of VIEWPORTS) {
  for (const route of ROUTES) {
    test(`el texto se lee sobre el cielo: ${route} en ${vp.name}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(vp);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route, { waitUntil: "networkidle" });
      await page.waitForFunction(
        () => document.querySelector<HTMLElement>(".sky canvas")?.style.opacity === "1",
      );
      /* El botón del copiloto flota sobre la página: no es fondo del texto. */
      await page.evaluate(() => {
        for (const el of document.querySelectorAll<HTMLElement>("body *")) {
          if (getComputedStyle(el).position === "fixed" && !el.closest(".sky, header")) el.style.visibility = "hidden";
        }
      });
      await page.waitForTimeout(200);

      const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const problems: string[] = [];
      const step = vp.height * 0.7;
      for (let y = 0; ; y = Math.min(total, y + step)) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(120);
        for (const p of await unreadable(page)) problems.push(`y=${Math.round(y)} ${p}`);
        if (y >= total) break;
      }
      expect(problems, problems.join("\n")).toEqual([]);
    });
  }
}
