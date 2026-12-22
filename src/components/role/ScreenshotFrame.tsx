import { useState } from "react";
import { isPending, type Screenshot } from "../../data/content";
import type { Accent } from "../../lib/accent";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";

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
 */
export default function ScreenshotFrame({ shot, accent, large = false }: Props) {
  const t = useT();
  const [failed, setFailed] = useState(false);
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
      <img
        src={shot.src}
        alt={alt}
        width={1600}
        height={large ? 853 : 1000}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`shot ${large ? "stand" : ""}`}
      />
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
    </figure>
  );
}
