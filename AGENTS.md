# Portafolio DIA: punto de entrada

Sitio bilingüe (es/en) de Dominick Ibarra Acedo, con un copiloto IA servido por un Cloudflare Worker. Este archivo solo orienta: el contenido vive donde apunta cada fila.

## Dónde vive cada cosa

| Carpeta | Qué contiene | Contrato |
|---|---|---|
| `src/data/` | todo el contenido del sitio y el prompt del copiloto | [CONTEXT](src/data/CONTEXT.md) |
| `src/pages/`, `src/components/`, `src/i18n/`, `src/lib/`, `src/sky/` | la interfaz y el cielo WebGL del fondo | [CONTEXT](src/CONTEXT.md) |
| `src/seo/`, `scripts/` | `<head>` por ruta, prerender e imagen social | [CONTEXT](src/seo/CONTEXT.md) |
| `worker/` | proxy del copiloto a Gemini | [CONTEXT](worker/CONTEXT.md) |
| `e2e/` | pruebas en navegador real | [CONTEXT](e2e/CONTEXT.md) |
| `public/` | CV, capturas, favicon e imagen social | se referencian desde `src/data/content.ts` |

## A dónde ir según la tarea

| Si vas a… | Abre |
|---|---|
| cambiar un texto, proyecto o captura | [src/data/CONTEXT.md](src/data/CONTEXT.md) |
| cambiar una pantalla o un componente | [src/CONTEXT.md](src/CONTEXT.md) |
| agregar o renombrar una ruta | [CONTEXT.md](CONTEXT.md), fila «ruta» |
| tocar el copiloto | [worker/CONTEXT.md](worker/CONTEXT.md) |
| saber qué más se mueve con un cambio | [CONTEXT.md](CONTEXT.md) |
| instalar, correr o desplegar | [README.md](README.md) |
| saber qué está probado y qué falta | [TESTING.md](TESTING.md) |

## La regla

Un cambio no está terminado hasta pasar el `## Check` del contrato de su carpeta.
