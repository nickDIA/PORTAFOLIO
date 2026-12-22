# worker: proxy del copiloto a Gemini

Un trabajo: validar cada petición a `/api/chat` y retransmitir la respuesta de Gemini.

## Entradas
- Prompt: `src/data/systemPrompt.ts`. Configuración: `wrangler.jsonc`.
- Clave: el secret `GEMINI_API_KEY` (en local, `.dev.vars`, que no se versiona).

## Proceso
1. `worker/validate.ts`, `worker/cors.ts` y `worker/gemini.ts` son puros, sin nada del runtime de Workers, para poder probarlos con Vitest.
2. Los límites se aplican aquí porque el endpoint es público; el contador del cliente es solo UX.
3. No envíes al cliente los errores de Gemini: van al log.

## Salidas
- El stream SSE sin reinterpretar, o un JSON con `error`.

## Check
`npx vitest run src/test/worker` pasa. Para probarlo en vivo: `npm run worker:dev` junto con `npm run dev`.
