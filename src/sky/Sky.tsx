import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { localDaylight, realHour } from "./daylight";
import { drawLetters, TEX_H, TEX_W } from "./glyphs";
import { FRAG, VERT } from "./shader";
import {
  formatHour,
  paletteAt,
  sceneAt,
  sunAt,
  type Marker,
  type RGB,
} from "./timeline";

/* ============================================================
   El cielo vive en el Layout, no en las páginas: al cambiar de
   ruta no se reinicia, viaja de una hora a otra.

   Degradación por pasos:
   1. Si el equipo no alcanza ~40 fps baja la resolución interna.
   2. Si ni así alcanza, deja de animar y solo pinta al hacer scroll.
   3. Sin WebGL queda el degradado CSS de la misma paleta.
   Con reduced-motion se comporta como el paso 2 desde el inicio.
   ============================================================ */

const FONT = '900 expanded 100px "Archivo Variable"';
const Z = 14;
const FOCAL = 1.25;

const css = (c: RGB, k = 1) =>
  `rgb(${c.map((v) => Math.round(Math.min(1, v * k) * 255)).join(" ")})`;

function readMarkers(): Marker[] {
  const y = window.scrollY;
  return [...document.querySelectorAll<HTMLElement>("[data-hour]")].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      top: r.top + y,
      bottom: r.bottom + y,
      hour: Number(el.dataset.hour),
      light: Number(el.dataset.light ?? 1),
      letters: el.dataset.letters ?? "",
    };
  });
}

export default function Sky() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refresh = useRef<() => void>(() => {});
  const { pathname } = useLocation();

  /* Cambio de ruta: hay secciones nuevas que leer. */
  useEffect(() => {
    refresh.current();
  }, [pathname]);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const still =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const daylight = localDaylight();
    let markers: Marker[] = readMarkers();
    let animated = !still;
    let quality = 1;
    let retries = 2;
    let raf = 0;
    let alive = true;
    let widths: RGB = [1.15, 0.38, 1.2];
    let ready = false;
    let born = 0;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });

    const first = sceneAt(markers, window.scrollY, window.innerHeight);
    const state = {
      hour: first.hour,
      light: first.light,
      rise: [0, 0, 0] as RGB,
      x: [0, 0, 0] as RGB,
      size: 4,
      camX: 0,
      camY: 0,
    };
    let mouseX = 0;
    let mouseY = 0;

    let uni: (name: string) => WebGLUniformLocation | null = () => null;
    if (gl) {
      const prog = gl.createProgram()!;
      for (const [type, src] of [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, FRAG],
      ] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 3, -1, -1, 3]),
          gl.STATIC_DRAW,
        );
        gl.enableVertexAttribArray(0);
        gl.bindAttribLocation(prog, 0, "p");
        gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
        const cache = new Map<string, WebGLUniformLocation | null>();
        uni = (n) => {
          if (!cache.has(n)) cache.set(n, gl.getUniformLocation(prog, n));
          return cache.get(n)!;
        };
        ready = true;
      }
    }

    const upload = () => {
      if (!gl || !ready || !alive) return;
      const letters = drawLetters(FONT);
      widths = letters.widths;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.ALPHA, TEX_W, TEX_H, 0,
        gl.ALPHA, gl.UNSIGNED_BYTE, letters.field,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      born = performance.now();
      canvas.style.opacity = "1";
      kick();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl?.viewport(0, 0, canvas.width, canvas.height);
    };

    /* Aplica la escena; con snap=true salta directo al objetivo. */
    const step = (dt: number, snap: boolean) => {
      const vh = window.innerHeight;
      const target = sceneAt(markers, window.scrollY, vh);
      const k = snap ? 1 : 1 - Math.exp(-dt * 5);
      let dh = target.hour - state.hour;
      if (dh > 12) dh -= 24;
      if (dh < -12) dh += 24;
      state.hour = (state.hour + dh * k + 24) % 24;
      state.light += (target.light - state.light) * k;

      const aspect = window.innerWidth / vh;
      const view = (Z / FOCAL) * aspect; // ancho visible a la distancia de las letras
      const gap = 0.12;
      const total = widths[0] + widths[1] + widths[2] + gap * 2;
      const trio = Math.min((view * 0.84) / total, 5.1);
      const single = Math.min(6.2, (view * (aspect > 1 ? 0.62 : 0.8)) / 1.2);
      const size = target.solo === null ? trio : single;
      const hidden = state.rise.every((r) => r < 0.02);
      state.size = hidden ? size : state.size + (size - state.size) * k;

      let cursor = (-total / 2) * trio;
      for (let i = 0; i < 3; i++) {
        const home = cursor + (widths[i] * trio) / 2;
        cursor += (widths[i] + gap) * trio;
        const x = target.solo === null ? home : aspect > 1 ? view * 0.27 : 0;
        if (state.rise[i] < 0.02) state.x[i] = x;
        else state.x[i] += (x - state.x[i]) * k;
        const intro = snap ? 1 : 1 - Math.exp(-dt * 2.6);
        state.rise[i] += (target.rise[i] - state.rise[i]) * intro;
      }
      const kc = snap ? 1 : 1 - Math.exp(-dt * 2.5);
      state.camX += (mouseX * 1.1 - state.camX) * kc;
      state.camY += (mouseY * 0.25 - state.camY) * kc;
    };

    const paint = (now: number) => {
      const p = paletteAt(state.hour);
      const dim = 0.2 + 0.8 * state.light;
      wrap.style.background = `linear-gradient(${css(p.zenith, dim)}, ${css(p.mid, dim)} 45%, ${css(p.horizon, dim)} 62%, ${css(p.zenith, dim * 0.6)} 63%)`;
      const clock = document.getElementById("reloj-cielo");
      const label = formatHour(realHour(state.hour, daylight));
      if (clock && clock.textContent !== label) clock.textContent = label;
      if (!gl || !ready || !born) return;

      const { sun, moon } = sunAt(state.hour);
      const aspect = canvas.width / canvas.height;
      gl.uniform2f(uni("uRes"), canvas.width, canvas.height);
      gl.uniform1f(uni("uT"), animated ? (now / 1000) % 3600 : 40);
      gl.uniform1f(uni("uHz"), aspect > 1 ? -0.12 : 0.12);
      gl.uniform1f(uni("uF"), FOCAL);
      gl.uniform1f(uni("uStars"), p.stars);
      gl.uniform1f(uni("uAur"), p.aurora);
      gl.uniform1f(uni("uCloud"), p.clouds);
      gl.uniform1f(uni("uLight"), state.light);
      gl.uniform2f(uni("uCam"), state.camX, state.camY);
      gl.uniform3fv(uni("uZen"), p.zenith);
      gl.uniform3fv(uni("uMid"), p.mid);
      gl.uniform3fv(uni("uHor"), p.horizon);
      gl.uniform3fv(uni("uSunC"), p.sun);
      gl.uniform3fv(uni("uFace"), p.face);
      gl.uniform3fv(uni("uSun"), sun);
      gl.uniform3fv(uni("uMoon"), moon);
      for (let i = 0; i < 3; i++) {
        const base = -(1 - state.rise[i]) * state.size * 1.04;
        gl.uniform3f(uni(`uL${i}`), state.x[i], base, state.size);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let last = performance.now();
    let slow = 0;
    let frames = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!alive) return;
      const raw = now - last;
      last = now;
      step(Math.min(raw, 100) / 1000, !animated);
      paint(now);
      if (!animated) return;

      /* Se mide por ventanas de 24 cuadros, o de ~1 s si el equipo va muy
         lento, para que la página nunca deje de responder por el cielo.
         Los primeros cuadros se descartan (compilación). */
      if (born && now - born > 600 && raw < 1000) {
        slow += raw;
        frames++;
        if (frames === 24 || (slow > 1000 && frames >= 4)) {
          const avg = slow / frames;
          slow = frames = 0;
          if (avg > 90) {
            animated = false;
          } else if (avg > 26 && quality > 0.6) {
            quality = Math.max(0.6, quality * 0.8);
            resize();
          } else if (avg > 55) {
            animated = false;
          }
        }
      }
      if (!document.hidden) kick();
    };
    const kick = () => {
      if (!raf && alive) raf = requestAnimationFrame(loop);
    };

    const onScroll = () => kick();
    const measure = () => {
      markers = readMarkers();
      kick();
    };
    const onResize = () => {
      resize();
      measure();
    };
    const onMouse = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !animated) return;
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (0.5 - e.clientY / window.innerHeight) * 2;
    };
    const onVisible = () => {
      last = performance.now();
      slow = frames = 0;
      /* Tapada, el navegador frena la página y la medición engaña: al
         volver se reintenta, pocas veces por si el equipo sí es lento. */
      if (!still && !document.hidden && retries > 0 && (quality < 1 || !animated)) {
        retries--;
        quality = 1;
        animated = true;
        resize();
      }
      kick();
    };

    refresh.current = measure;
    resize();
    const ro =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMouse, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    kick();
    /* Las letras esperan a su tipografía; si no llega, se dibujan igual. */
    if (ready) {
      const wait = document.fonts?.load(FONT, "DIA") ?? Promise.resolve();
      wait.then(upload, upload);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMouse);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="sky">
      <canvas ref={canvasRef} />
    </div>
  );
}
