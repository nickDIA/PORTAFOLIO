# src/seo: el head de cada ruta

Un trabajo: calcular título, descripción, canonical, Open Graph y hreflang de cada ruta.

## Entradas
- `src/data/content.ts`, `src/data/site.ts` y `src/i18n/locale.ts`.

## Proceso
1. `src/seo/meta.ts` es la única fuente. La usan `src/lib/useHeadMeta.ts` al navegar y `scripts/prerender.mjs` en el build.
2. Mantenlo sin JSX ni React: el prerender lo carga en Node.
3. `scripts/gen-og-image.mjs` genera la imagen social: `npm run og-image`.

## Salidas
- `dist/<ruta>/index.html` por cada ruta, `dist/sitemap.xml` y `dist/robots.txt`. Nunca se editan a mano.

## Check
`npx vitest run src/seo` pasa y `npm run build` lista todas las rutas prerenderizadas.
