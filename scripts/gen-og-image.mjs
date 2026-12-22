/* ============================================================
   Genera public/og-image.png (1200×630), la previsualización
   social: el amanecer del hero, fotografiado del sitio real.

   Es un asset ESTÁTICO: se corre a mano cuando cambia el diseño
   (`npm run og-image`) y el PNG se commitea en /public. NO forma
   parte del build de producción; reutiliza el Chromium de los E2E.
   ============================================================ */

import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "og-image.png");

const server = await createServer({ root, server: { port: 5199 }, logLevel: "error" });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce", // cielo estático: siempre la misma foto
  });
  await page.goto(server.resolvedUrls.local[0], { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector(".sky canvas")?.style.opacity === "1",
  );
  /* Solo el cielo, las letras y una firma: la imagen se ve en chico. */
  await page.evaluate(() => {
    document.getElementById("root").style.visibility = "hidden";
    document.querySelector(".sky").style.visibility = "visible";
    const sign = document.createElement("div");
    sign.style.cssText =
      "position:fixed;inset:auto 0 0;padding:120px 90px 44px;display:flex;justify-content:space-between;align-items:end;background:linear-gradient(transparent,rgb(7 11 22/.8) 55%)";
    sign.innerHTML =
      '<p class="title-md" style="font-size:40px">Dominick Ibarra Acedo</p><p style="font-size:24px;font-weight:500">Desarrollo web, servicios IT e IA</p>';
    document.body.append(sign);
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out, type: "png" });
  console.log(`✓ og-image → ${out}`);
} finally {
  await browser.close();
  await server.close();
}
