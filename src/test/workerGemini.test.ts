import { describe, expect, it } from "vitest";
import { LANGUAGE_REMINDER, toGeminiContents, withToday } from "../../worker/gemini";

describe("petición a Gemini", () => {
  it("traduce los roles y recuerda el idioma solo en el último mensaje", () => {
    expect(
      toGeminiContents([
        { role: "user", content: "Hola" },
        { role: "assistant", content: "¿En qué ayudo?" },
        { role: "user", content: "What is Nautylab?" },
      ]),
    ).toEqual([
      { role: "user", parts: [{ text: "Hola" }] },
      { role: "model", parts: [{ text: "¿En qué ayudo?" }] },
      { role: "user", parts: [{ text: "What is Nautylab?" }, { text: LANGUAGE_REMINDER }] },
    ]);
  });

  it("agrega la fecha de hoy sin tocar el prompt", () => {
    const r = withToday("PROMPT", new Date("2026-12-22T21:00:00Z"));
    expect(r.startsWith("PROMPT\n")).toBe(true);
    expect(r).toContain("Hoy es 2026-12-22.");
  });
});
