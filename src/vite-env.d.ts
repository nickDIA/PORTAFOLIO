/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Dominio canónico del sitio para canonical/OG (default: producción en Pages). */
  readonly VITE_SITE_URL?: string;
  /** URL del Worker del copiloto (default: DEFAULT_COPILOT_URL en src/data/site.ts). */
  readonly VITE_COPILOT_URL?: string;
}
