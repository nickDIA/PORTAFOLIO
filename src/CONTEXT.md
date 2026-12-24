# src: la interfaz del sitio

Un trabajo: mostrar el contenido de `src/data/` en los dos idiomas.

## Entradas
- Contenido: `src/data/content.ts`. Textos de interfaz (botones, etiquetas): `src/i18n/ui.ts`.
- Idioma y enlaces internos: `src/i18n/locale.ts` (`useT`, `localizePath`).
- Color por rol: `src/lib/accent.ts`. Hora y letra por rol: `src/lib/daytime.ts`. Tokens: `src/index.css`.
- Fondo (cielo, mar y letras D-I-A en WebGL): `src/sky/`. `timeline.ts` es la parte pura (paleta por hora, escena por scroll), `shader.ts` el dibujo, `daylight.ts` ajusta el reloj al amanecer real del visitante (`zones.ts` son las coordenadas de cada zona horaria, generadas desde IANA), `glyphs.ts` la textura de las letras, `Sky.tsx` el lienzo.

No cargues `worker/` ni `src/seo/` para un cambio visual.

## Proceso
1. Las páginas (`src/pages/`) componen; las piezas viven en `src/components/` (`role/` para las páginas de rol, `copilot/` para el chat).
2. No escribas textos en los componentes: van en `content.ts` o en `ui.ts`, en ambos idiomas.
3. Construye los enlaces internos con `localizePath`.
4. Cada sección declara su cielo con `data-hour` (0–24), `data-light` (0 para leer, 1 a plena luz) y `data-letters` (subconjunto de `DIA`). No importan nada de `src/sky/`.
5. `src/i18n/locale.ts` va sin JSX a propósito: también lo compila el Worker.

## Salidas
- Componentes con su prueba al lado (`Nombre.test.tsx`).

## Check
`npm run build` y `npm test` pasan; incluyen la auditoría axe de `src/a11y.test.tsx`. Si cambió el cielo, un color o el lugar de un texto, también `npx playwright test e2e/sky-contrast.spec.ts`.
