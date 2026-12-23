import { useEffect, useRef, type MouseEvent } from "react";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";

interface Props {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

/**
 * Captura ampliada sobre un <dialog> nativo: el navegador atrapa el foco,
 * cierra con Escape y devuelve el foco a la captura. En vertical la imagen
 * se agranda por alto y se recorre de lado; en horizontal cabe entera.
 */
export default function ShotViewer({ src, alt, caption, onClose }: Props) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  /* Solo cuenta el fondo: un clic en la imagen o en el pie no cierra */
  const closeFromBackdrop = (e: MouseEvent) => {
    if (e.target === e.currentTarget) ref.current?.close();
  };

  return (
    <dialog ref={ref} aria-label={alt} onClose={onClose} className="viewer">
      <div className="viewer-bar">
        <p>{caption}</p>
        <button type="button" onClick={() => ref.current?.close()} className="btn-line shrink-0">
          {t(ui.project.closeScreenshot)}
        </button>
      </div>
      <div
        role="group"
        aria-label={t(ui.project.enlargedScreenshot)}
        tabIndex={0}
        onClick={closeFromBackdrop}
        className="viewer-stage"
      >
        <img src={src} alt={alt} />
      </div>
    </dialog>
  );
}
