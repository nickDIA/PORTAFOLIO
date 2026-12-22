import { describe, expect, it } from "vitest";
import wrangler from "../../wrangler.jsonc?raw";
import indexHtml from "../../index.html?raw";
import { resolveAllowedOrigin } from "../../worker/cors";
import { DEFAULT_SITE_URL } from "../data/site";
import { renderRobots, SITE_URL } from "./meta";

/* Estos archivos no pueden importar site.ts: la prueba avisa si se
   cambia el dominio en uno y se olvida en otro. */
describe("dominio del sitio", () => {
  it("el Worker acepta peticiones desde el dominio del sitio", () => {
    const allowed = /"ALLOWED_ORIGIN":\s*"([^"]+)"/.exec(wrangler)?.[1];
    expect(allowed).toBeTruthy();
    expect(resolveAllowedOrigin(allowed, DEFAULT_SITE_URL)).toBe(DEFAULT_SITE_URL);
  });

  it("index.html solo usa el dominio del sitio", () => {
    const hosts = indexHtml.match(/https:\/\/[^/"]+/g) ?? [];
    expect([...new Set(hosts)]).toEqual([DEFAULT_SITE_URL]);
  });

  it("robots.txt apunta al sitemap del dominio en uso", () => {
    expect(renderRobots()).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
