import "@testing-library/jest-dom/vitest";

/* jsdom no implementa canvas: sin contexto, el cielo cae a su
   degradado CSS, que es justo el camino sin WebGL. */
HTMLCanvasElement.prototype.getContext = (() =>
  null) as typeof HTMLCanvasElement.prototype.getContext;
