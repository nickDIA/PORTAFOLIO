# src/data: la única fuente de contenido

Un trabajo: guardar lo que el sitio afirma y generar con ello el prompt del copiloto.

## Entradas
- `src/data/content.ts`: perfil, roles, proyectos, experiencia, landing y «Sobre mí».
- `src/data/site.ts`: usuario de GitHub, dominio del sitio y dirección del Worker.
- Capturas en `public/screenshots/` y CV en `public/cv.pdf` (español) y `public/cv-en.pdf` (inglés): si cambia uno, cambia el otro.

## Proceso
1. Edita `content.ts`. Cada texto lleva `es` y `en`; el prompt se genera solo desde el español.
2. Lo que falte se marca `[[TODO` en ambos idiomas: la interfaz lo muestra pendiente y el prompt lo omite.
3. Cada rol tiene exactamente un proyecto `featured`, y cada captura un `alt` en ambos idiomas.
4. No agregues hechos al copiloto en `systemPrompt.ts`: ahí solo viven las reglas de comportamiento.

## Salidas
- `SYSTEM_PROMPT`, que consume `worker/index.ts`. No llega a producción hasta redesplegar el Worker.

## Check
`npx vitest run src/data` pasa: comprueba los invariantes de arriba y que ningún `[[TODO` llegue al prompt.
