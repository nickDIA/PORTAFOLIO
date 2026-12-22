import type { RoleId } from "../data/content";

/* Cada rol ocurre a una hora y tiene una letra de D-I-A:
   Desarrollo a mediodía, IT al atardecer, Automatización con aurora. */
export const roleSky: Record<RoleId, { hour: number; letter: string }> = {
  web: { hour: 12.5, letter: "D" },
  it: { hour: 18.7, letter: "I" },
  ai: { hour: 22, letter: "A" },
};
