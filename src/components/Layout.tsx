import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { roles } from "../data/content";
import { useLocale, useT, localizePath, stripLocalePrefix } from "../i18n/locale";
import { ui } from "../i18n/ui";
import { useHeadMeta } from "../lib/useHeadMeta";
import { useScrolled } from "../lib/useScrolled";
import Sky from "../sky/Sky";
import ChatDock from "./copilot/ChatDock";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center font-semibold underline-offset-8 decoration-2 hover:underline ${
    isActive ? "underline" : ""
  }`;

export default function Layout() {
  const locale = useLocale();
  const t = useT();
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const scrolled = useScrolled();

  /* <head> SEO por ruta (canonical, Open Graph, Twitter, hreflang) —
     el gemelo en runtime del prerender. Ver src/seo/meta.ts. */
  useHeadMeta();

  /* lang del documento sincronizado con el idioma actual — accesibilidad
     y corrección semántica, no solo cosmético. */
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  /* Cada página empieza arriba, donde está su hora del día. */
  useLayoutEffect(() => {
    setMenu(false);
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  /* Menú móvil abierto: Escape o tocar fuera lo cierran. */
  useEffect(() => {
    if (!menu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      menuButtonRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      /* El botón ya alterna por su cuenta: cerrarlo aquí lo reabriría */
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setMenu(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menu]);

  const otherLocale = locale === "es" ? "en" : "es";
  const otherLocalePath = localizePath(
    stripLocalePrefix(location.pathname),
    otherLocale,
  );
  const otherLocaleLabel = otherLocale === "en" ? "English" : "Español";

  return (
    <div className="min-h-screen flex flex-col">
      <Sky />

      {/* Accesibilidad: enlace para saltar la navegación con teclado */}
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-surface focus:px-4 focus:py-2 focus:rounded"
      >
        {t(ui.layout.skipLink)}
      </a>

      <header className="fixed inset-x-0 top-0 z-40 bg-linear-to-b from-ink/90 via-ink/75 via-60% to-transparent pb-7">
        {/* Al bajar, el velo se vuelve sólido: sin esto los títulos se leían detrás del menú */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 -z-10 h-17 border-b border-text/10 bg-ink transition-opacity duration-200 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />
        <nav
          aria-label={t(ui.layout.navLabel)}
          className="wrap flex flex-wrap items-center gap-x-8 pt-3"
        >
          <NavLink
            to={localizePath("/", locale)}
            end
            aria-label={t(ui.layout.brand)}
            className="title-md inline-flex min-h-11 items-center"
          >
            DIA
          </NavLink>
          {/* La hora del cielo: la escribe src/sky, avanza con el scroll */}
          <span
            id="reloj-cielo"
            aria-hidden="true"
            title={t(ui.layout.clockTitle)}
            className="tabular-nums text-text-muted"
          />

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menu}
            aria-controls="menu-principal"
            onClick={() => setMenu((v) => !v)}
            className="btn-line ml-auto lg:hidden"
          >
            {t(menu ? ui.layout.menuClose : ui.layout.menuOpen)}
          </button>

          <ul
            ref={menuRef}
            id="menu-principal"
            className={`${menu ? "flex" : "hidden"} mt-3 w-full flex-col gap-x-7 rounded-2xl bg-surface p-5 lg:mt-0 lg:ml-auto lg:flex lg:w-auto lg:flex-row lg:items-center lg:bg-transparent lg:p-0`}
          >
            {roles.map((r) => (
              <li key={r.id}>
                <NavLink to={localizePath(r.slug, locale)} className={linkClass}>
                  {t(r.name)}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to={localizePath("/sobre-mi", locale)} className={linkClass}>
                {t(ui.about.navLabel)}
              </NavLink>
            </li>
            <li>
              <NavLink
                to={otherLocalePath}
                hrefLang={otherLocale}
                className="inline-flex min-h-11 items-center text-text-muted underline-offset-8 hover:text-text hover:underline"
              >
                {otherLocaleLabel}
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <main id="contenido" className="flex-1">
        <Outlet />
      </main>

      {/* Dock persistente del copiloto — acompaña todas las rutas */}
      <ChatDock />
    </div>
  );
}
