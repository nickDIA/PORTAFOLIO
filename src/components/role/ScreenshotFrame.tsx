import { useState } from "react";
import { isPending, type Screenshot } from "../../data/content";
import type { Accent } from "../../lib/accent";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";
import ShotViewer from "./ShotViewer";

interface Props {
  shot: Screenshot;
  accent: Accent;
  /** Captura protagonista: se levanta del agua y lleva el pie en grande. */
  large?: boolean;
}

/**
 * Captura de pantalla. Si la imagen aún no existe en /public
 * (placeholder [[TODO o error de carga), muestra un marco punteado
 * con la ruta esperada — el sitio nunca enseña imágenes rotas.
 * La captura real es un botón que la abre ampliada.
 */
export default function ScreenshotFrame({ shot, accent, large = false }: Props) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const alt = t(shot.alt);
  const pending = isPending(shot.src) || isPending(alt) || failed;

  if (pending) {
    return (
      <figure
        className={`flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-surface p-6 ${accent.borderSoft}`}
      >
        <span className="text-sm text-text-muted">
          {t(ui.project.pendingScreenshot)}
        </span>
        <span className="text-center font-mono text-xs text-text-muted">
          public{shot.src}
        </span>
      </figure>
    );
  }

  return (
    <figure>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setZoomed(true)}
        className={`shot-button ${large ? "stand" : ""}`}
      >
        <span className="sr-only">{t(ui.project.enlargeScreenshot)}: </span>
        <img
          src={shot.src}
          alt={alt}
          width={1600}
          height={large ? 853 : 1000}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="shot"
        />
        <svg aria-hidden="true" viewBox="0 0 24 24" className="shot-hint">
          <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
        </svg>
      </button>
      {shot.caption && (
        <figcaption
          className={
            large
              ? "title-md mt-6 max-w-[34ch] lg:mt-8"
              : "mt-4 text-text-muted"
          }
        >
          {t(shot.caption)}
        </figcaption>
      )}
      {zoomed && (
        <ShotViewer
          src={shot.src}
          alt={alt}
          caption={shot.caption && t(shot.caption)}
          onClose={() => setZoomed(false)}
        />
      )}
    </figure>
  );
}
