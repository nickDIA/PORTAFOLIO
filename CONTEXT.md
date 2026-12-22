# Índice de impacto: qué más se mueve con cada cambio

El flujo en una línea: `src/data/content.ts` alimenta la interfaz, el `<head>` y el prompt del copiloto.

| Si cambias… | También se mueve | No se mueve |
|---|---|---|
| un texto de `src/data/content.ts` | la interfaz, `src/seo/meta.ts` y, si es perfil, rol, proyecto o experiencia, el prompt: hay que redesplegar el Worker | `src/i18n/ui.ts`, que solo tiene textos de interfaz |
| una **ruta** o el `slug` de un rol | los dos árboles (es y `/en`) de `src/App.tsx`, `ROUTES` en `src/seo/meta.ts` y sus pruebas, `e2e/` | `src/i18n/locale.ts`: el prefijo `/en` se calcula |
| un `RoleId` | `src/lib/accent.ts` y los tokens `--color-signal-*` de `src/index.css` | `worker/` |
| la paleta o el hero del cielo (`src/sky/`) | la imagen social (`npm run og-image`) y `e2e/sky-contrast.spec.ts` | `src/data/` |
| los límites del copiloto (`LIMITS` en `worker/validate.ts`) | `MAX_USER_MESSAGES` y `maxLength` en `src/components/copilot/ChatDock.tsx`, que repiten el valor | `src/data/systemPrompt.ts` |
| el dominio del sitio (`DEFAULT_SITE_URL` en `src/data/site.ts`) | `ALLOWED_ORIGIN` en `wrangler.jsonc` y redespliegue del Worker, `index.html`; pasos en [README.md](README.md), «Cambiar de cuenta o dominio» | `DEFAULT_COPILOT_URL`, que apunta al Worker; `robots.txt` y `sitemap.xml`, que se generan en el build |
| el usuario de GitHub (`GITHUB_USER` en `src/data/site.ts`) | el prompt (redesplegar el Worker), los dos CV de `public/` y la insignia de `README.md` | el dominio del sitio |
| los comentarios `SEO:start` / `SEO:end` de `index.html` | `scripts/prerender.mjs`, que los busca para reemplazar el bloque | `src/seo/meta.ts` |
