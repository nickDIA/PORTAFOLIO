import type { ChatMessage } from "./validate";

/* Puro, igual que validate.ts, para poder probarlo con Vitest. */

/* Con los datos en español, la regla del prompt sola no basta: junto al
   último mensaje el modelo sí la respeta. */
export const LANGUAGE_REMINDER =
  "(Site note, not from the visitor: write your whole answer in the language of the message above. English message, English answer. Mensaje en español, respuesta en español.)";

/** Gemini usa "model" en vez de "assistant" para el turno del asistente. */
export const toGeminiContents = (messages: ChatMessage[]) =>
  messages.map((m, i) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      { text: m.content },
      ...(i === messages.length - 1 ? [{ text: LANGUAGE_REMINDER }] : []),
    ],
  }));

/** El modelo no sabe qué día es: sin la fecha toma lo ya terminado por futuro. */
export const withToday = (prompt: string, now: Date): string =>
  `${prompt}\n\n== FECHA ==\nHoy es ${now.toISOString().slice(0, 10)}. Todo periodo con fecha final anterior a hoy ya terminó: háblalo en pasado.`;
