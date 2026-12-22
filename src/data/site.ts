/* Cuentas y direcciones del sitio: el único lugar del código que las define.
   Lo importa content.ts, que también compila el Worker: sin JSX ni
   import.meta.env. Pasos para cambiarlas: README, «Cambiar de cuenta o dominio». */

/** Usuario de GitHub que se enlaza en el sitio y conoce el copiloto. */
export const GITHUB_USER = "nickDIA";

/** Dirección pública del sitio, sin barra final. Debe estar en ALLOWED_ORIGIN (wrangler.jsonc). */
export const DEFAULT_SITE_URL = "https://portafolio-ccq.pages.dev";

/** Worker del copiloto. El subdominio es el de la cuenta de Cloudflare, no el de GitHub. */
export const DEFAULT_COPILOT_URL =
  "https://portafolio-copiloto.dominickomg.workers.dev/api/chat";
