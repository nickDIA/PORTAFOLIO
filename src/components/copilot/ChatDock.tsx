import { useEffect, useRef, useState } from "react";
import { DEFAULT_COPILOT_URL } from "../../data/site";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";
import { useScrolled } from "../../lib/useScrolled";

/* ============================================================
   Copiloto IA — dock persistente (no modal).
   Vive en el Layout: acompaña todas las rutas sin bloquear la
   página. Habla con el Cloudflare Worker (/api/chat), que hace
   proxy a la API de Gemini con el system prompt generado desde
   content.ts.

   El límite real de mensajes lo aplica el Worker; el contador
   local es UX para que el visitante sepa dónde está parado.

   El copiloto mismo ya responde en el idioma en que le escriban
   (ver systemPrompt.ts, regla 4) — solo el chrome del widget
   (botones, placeholders) sigue el idioma del sitio.
   ============================================================ */

/* En dev, "/api/chat" lo proxya Vite al Worker local (localhost:8787).
   En el build de producción apunta al Worker desplegado. La variable de
   build VITE_COPILOT_URL sobreescribe ambos si se define. */
const ENDPOINT =
  import.meta.env.VITE_COPILOT_URL ??
  (import.meta.env.PROD ? DEFAULT_COPILOT_URL : "/api/chat");
const MAX_USER_MESSAGES = 15;
const STORAGE_KEY = "copiloto-conversacion";

interface Msg {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

function cargarConversacion(): Msg[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Msg[]) : [];
  } catch {
    return [];
  }
}

export default function ChatDock() {
  const t = useT();
  const [open, setOpen] = useState(false);
  /* Al bajar se reduce a un ícono para no tapar capturas ni texto */
  const compact = useScrolled();
  const [messages, setMessages] = useState<Msg[]>(cargarConversacion);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  /* Sigue la respuesta solo si el visitante está al final; si subió a leer, no lo mueve */
  const followRef = useRef(true);

  const userCount = messages.filter((m) => m.role === "user").length;
  const limitReached = userCount >= MAX_USER_MESSAGES;

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    const log = logRef.current;
    if (log && followRef.current) log.scrollTop = log.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    followRef.current = true;
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;

    /* La conversación contiene su propio scroll (overscroll-contain); el resto
       del panel no tiene, y sin esto la rueda movería la página de atrás.
       React registra onWheel como pasivo, por eso va a mano. Ctrl+rueda es zoom. */
    const panel = panelRef.current;
    const contener = (e: WheelEvent) => {
      if (!e.ctrlKey && !log?.contains(e.target as Node)) e.preventDefault();
    };
    panel?.addEventListener("wheel", contener, { passive: false });
    return () => panel?.removeEventListener("wheel", contener);
  }, [open]);

  /* Otras partes del sitio pueden abrir el dock sin conocerlo */
  useEffect(() => {
    const abrir = () => setOpen(true);
    window.addEventListener("copiloto:abrir", abrir);
    return () => window.removeEventListener("copiloto:abrir", abrir);
  }, []);

  function cerrar() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  /** Añade texto al último mensaje (el del asistente en curso). */
  const appendToLast = (texto: string) =>
    setMessages((h) => {
      const copia = [...h];
      const ultimo = copia[copia.length - 1];
      copia[copia.length - 1] = { ...ultimo, content: ultimo.content + texto };
      return copia;
    });

  async function enviar(texto: string) {
    const contenido = texto.trim();
    if (!contenido || streaming || limitReached) return;

    /* El historial hacia el Worker excluye mensajes de error locales */
    const historial = [
      ...messages.filter((m) => !m.error),
      { role: "user" as const, content: contenido },
    ];
    followRef.current = true;
    inputRef.current?.focus({ preventScroll: true });
    setMessages((h) => [
      ...h,
      { role: "user", content: contenido },
      { role: "assistant", content: "" },
    ]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: historial.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!res.ok || !res.body) {
        const detalle = await res
          .json()
          .then((d: { error?: string }) => d.error)
          .catch(() => undefined);
        throw new Error(detalle ?? `HTTP ${res.status}`);
      }

      /* Parseo del stream SSE de la API de Gemini */
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        /* Gemini termina cada evento con CRLF ("\r\n\r\n"); normalizamos a
           LF para que el split de abajo funcione sin importar el estilo
           de línea que use el proveedor upstream. */
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        const eventos = buffer.split("\n\n");
        buffer = eventos.pop() ?? "";
        for (const evento of eventos) {
          for (const lineaRaw of evento.split("\n")) {
            if (!lineaRaw.startsWith("data:")) continue;
            try {
              const data = JSON.parse(lineaRaw.slice(5).trim()) as {
                candidates?: { content?: { parts?: { text?: string }[] } }[];
              };
              const texto = data.candidates?.[0]?.content?.parts
                ?.map((p) => p.text ?? "")
                .join("");
              if (texto) appendToLast(texto);
            } catch {
              /* líneas no-JSON se ignoran */
            }
          }
        }
      }
    } catch (err) {
      const detalle =
        err instanceof Error && err.message ? err.message : t(ui.chatDock.networkError);
      setMessages((h) => {
        const copia = [...h];
        copia[copia.length - 1] = {
          role: "assistant",
          content: `${t(ui.chatDock.errorPrefix)} (${detalle}).`,
          error: true,
        };
        return copia;
      });
    } finally {
      setStreaming(false);
    }
  }

  const dockLabel = t(ui.chatDock.dockLabel);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          ref={panelRef}
          id="copiloto-panel"
          role="dialog"
          aria-label={dockLabel}
          onKeyDown={(e) => {
            if (e.key === "Escape") cerrar();
          }}
          className="flex h-[min(32rem,70vh)] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl"
        >
          {/* Header */}
          <header className="flex touch-pinch-zoom items-center justify-between border-b border-signal-ai/20 px-4 py-3">
            <div>
              <h2 className="text-lg font-bold">
                {dockLabel}
              </h2>
              <p className="text-sm text-text-muted">
                {t(ui.chatDock.subtitle)}
              </p>
            </div>
            <button
              type="button"
              onClick={cerrar}
              aria-label={t(ui.chatDock.closeAriaLabel)}
              className="grid size-11 place-items-center rounded-full text-text-muted transition-colors hover:text-text"
            >
              ✕
            </button>
          </header>

          {/* Mensajes */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label={t(ui.chatDock.conversationAriaLabel)}
            onScroll={(e) => {
              const el = e.currentTarget;
              followRef.current =
                el.scrollHeight - el.clientHeight - el.scrollTop < 24;
            }}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
          >
            {/* El píxel extra lo mantiene desplazable: sin nada que desplazar,
                overscroll-contain no actúa y el gesto pasa a la página */}
            <div className="min-h-[calc(100%+1px)] space-y-3 px-4 py-4">
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-text-muted">{t(ui.chatDock.intro)}</p>
                  <ul className="space-y-2">
                    {ui.chatDock.suggestions.map((s) => (
                      <li key={t(s)}>
                        <button
                          type="button"
                          onClick={() => enviar(t(s))}
                          className="w-full rounded-xl border border-signal-ai/40 px-4 py-2.5 text-left text-sm font-semibold text-signal-ai transition-colors hover:bg-signal-ai/10"
                        >
                          {t(s)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                messages.map((m, i) => (
                  <p
                    key={i}
                    className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "ml-auto bg-signal-ai/15 text-text"
                        : m.error
                          ? "border border-danger/40 text-danger"
                          : "bg-ink text-text"
                    }`}
                  >
                    {m.content ||
                      (streaming && i === messages.length - 1 ? "…" : "")}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Entrada */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(input);
            }}
            className="touch-pinch-zoom border-t border-signal-ai/20 p-3"
          >
            {limitReached ? (
              <p className="px-1 py-2 text-sm text-text-muted">
                {t(ui.chatDock.limitReached).replace(
                  "{n}",
                  String(MAX_USER_MESSAGES),
                )}
              </p>
            ) : (
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  /* readOnly y no disabled: así conserva el foco y las teclas no mueven la página */
                  readOnly={streaming}
                  maxLength={1000}
                  aria-label={t(ui.chatDock.inputLabel)}
                  placeholder={
                    streaming
                      ? t(ui.chatDock.respondingPlaceholder)
                      : t(ui.chatDock.inputLabel)
                  }
                  className="min-w-0 min-h-11 flex-1 rounded-xl border border-text/25 bg-ink px-3 py-2 text-base placeholder:text-text-muted read-only:opacity-50"
                />
                <button
                  type="submit"
                  disabled={streaming || input.trim().length === 0}
                  className="min-h-11 rounded-xl border border-signal-ai/40 px-4 text-sm font-semibold text-signal-ai transition-colors hover:bg-signal-ai/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t(ui.chatDock.send)}
                </button>
              </div>
            )}
            <p className="mt-2 px-1 text-right text-sm tabular-nums text-text-muted">
              {userCount}/{MAX_USER_MESSAGES}
            </p>
          </form>
        </section>
      )}

      {/* Botón del dock */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => (open ? cerrar() : setOpen(true))}
        aria-expanded={open}
        aria-controls="copiloto-panel"
        title={compact ? dockLabel : undefined}
        className={`flex min-h-12 items-center justify-center gap-2 rounded-full border border-text/15 bg-surface font-semibold shadow-xl transition-colors hover:bg-ink ${
          compact ? "w-12" : "px-5"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 shrink-0 text-signal-ai"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        >
          <path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5Z" />
        </svg>
        <span className={compact ? "sr-only" : undefined}>{dockLabel}</span>
      </button>
    </div>
  );
}
