/* Puro, igual que validate.ts, para poder probarlo con Vitest. */

/**
 * Origen que se devuelve en Access-Control-Allow-Origin. La cabecera solo
 * admite uno, así que de la lista separada por comas se elige el que coincide
 * con la petición. Si ninguno coincide, va el primero y el navegador bloquea.
 */
export function resolveAllowedOrigin(
  allowed: string | undefined,
  requestOrigin: string | null,
): string {
  const list = (allowed ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  if (list.length === 0) return "*";
  return requestOrigin && list.includes(requestOrigin) ? requestOrigin : list[0];
}
