/* ============================================================
   El reloj del cielo, puesto al sol del visitante. Las escenas
   usan un día fijo que amanece a las 6.4 y se oculta a las 18.7
   (así cada una conserva su paleta); aquí esas horas se traducen
   a las reales del lugar y la fecha en que se abre la página.
   El lugar sale de la zona horaria del navegador: no pide permiso
   de ubicación ni consulta ningún servicio.
   ============================================================ */

import { zoneCoords } from "./zones";

/** Horas del día fijo en que ocurren las escenas de amanecer y atardecer. */
export const DAWN = 6.4;
export const DUSK = 18.7;

export interface Daylight {
  rise: number; // hora local del amanecer, 0–24
  length: number; // horas de luz
}

const rad = Math.PI / 180;

/**
 * Amanecer y duración del día (ecuación del amanecer, error de un par de
 * minutos). `offset` son los minutos por delante de UTC. Da null cuando el
 * sol no sale o no se oculta en todo el día, cerca de los polos.
 */
export function daylightAt(
  lat: number,
  lon: number,
  date: Date,
  offset = -date.getTimezoneOffset(),
): Daylight | null {
  /* Días desde el 1 de enero de 2000 (10957 desde 1970), en fecha local. */
  const n = Math.floor((date.getTime() / 60000 + offset) / 1440) - 10957;
  const noon = n - lon / 360;
  const M = (357.5291 + 0.98560028 * noon) * rad;
  const center = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
  const L = M + (center + 282.9372) * rad;
  const transit = noon + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const decl = Math.asin(Math.sin(L) * Math.sin(23.4397 * rad));
  /* −0.833°: la refracción y el radio del sol adelantan el amanecer. */
  const cos =
    (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(decl)) /
    (Math.cos(lat * rad) * Math.cos(decl));
  if (Math.abs(cos) >= 1) return null;
  const length = (Math.acos(cos) / rad / 15) * 2;
  const rise = 12 + (transit - n) * 24 + offset / 60 - length / 2;
  return { rise: ((rise % 24) + 24) % 24, length };
}

/** Luz de hoy donde está el visitante, o null si no se puede saber. */
export function localDaylight(date = new Date()): Daylight | null {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const at = zone ? zoneCoords(zone) : null;
  return at && daylightAt(at[0], at[1], date);
}

/** Traduce una hora del día fijo a la hora real; sin datos, la deja igual. */
export function realHour(hour: number, day: Daylight | null): number {
  if (!day) return hour;
  const span = DUSK - DAWN;
  const since = (((hour - DAWN) % 24) + 24) % 24;
  const passed =
    since <= span
      ? (since / span) * day.length
      : day.length + ((since - span) / (24 - span)) * (24 - day.length);
  return (day.rise + passed) % 24;
}
