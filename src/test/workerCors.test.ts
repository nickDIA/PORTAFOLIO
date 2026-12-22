import { describe, expect, it } from "vitest";
import { resolveAllowedOrigin } from "../../worker/cors";

const VIEJO = "https://viejo.pages.dev";
const NUEVO = "https://nuevo.pages.dev";

describe("resolveAllowedOrigin", () => {
  it("acepta cualquiera de los orígenes de la lista", () => {
    const lista = `${VIEJO}, ${NUEVO}/`;
    expect(resolveAllowedOrigin(lista, VIEJO)).toBe(VIEJO);
    expect(resolveAllowedOrigin(lista, NUEVO)).toBe(NUEVO);
  });

  it("no refleja un origen ajeno ni uno parecido", () => {
    for (const ajeno of ["https://otro.com", `${VIEJO}.otro.com`, "null", null]) {
      expect(resolveAllowedOrigin(VIEJO, ajeno)).toBe(VIEJO);
    }
  });

  it("sin configurar queda abierto, como en desarrollo local", () => {
    expect(resolveAllowedOrigin(undefined, VIEJO)).toBe("*");
  });
});
