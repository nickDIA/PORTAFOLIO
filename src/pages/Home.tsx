import { Link } from "react-router-dom";
import { landing, profile, roles } from "../data/content";
import { roleAccent } from "../lib/accent";
import { roleSky } from "../lib/daytime";
import ScreenshotFrame from "../components/role/ScreenshotFrame";
import Closing from "../components/Closing";
import MainCta from "../components/MainCta";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useLocale, useT, localizePath } from "../i18n/locale";
import { ui } from "../i18n/ui";

/* ============================================================
   Landing para CLIENTES (no técnicos), contada como un día:
   amanece con DIA sobre el mar, cada servicio ocurre a su hora
   con su letra en pie, y al final vuelve a amanecer. Las
   secciones solo declaran hora, luz y letras (data-*); el cielo
   las lee desde src/sky.
   ============================================================ */

export default function Home() {
  useDocumentTitle();
  const t = useT();
  const locale = useLocale();

  return (
    <>
      <section
        aria-label={t(ui.home.presentationLabel)}
        data-hour="6.4"
        data-letters="DIA"
        className="flex min-h-svh flex-col justify-end pt-[49svh] lg:pt-[55svh]"
      >
        <div className="over-water">
  <div className="wrap grid gap-x-16 gap-y-4 pb-24 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:pb-24">
            <h1 className="title-hero max-sm:text-[1.9rem]">{t(landing.hero.headline)}</h1>
            <div>
              <p className="lead">{t(landing.hero.sub)}</p>
              <div className="mt-4 flex flex-wrap lg:mt-6 items-center gap-x-6 gap-y-3">
                <MainCta />
                <p className="text-sm text-text-muted">
                  {profile.name}, {t(profile.title).toLowerCase()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {landing.services.map((s) => {
        const role = roles.find((r) => r.id === s.role)!;
        const sky = roleSky[s.role];
        const shots = landing.evidence.filter((e) => e.role === s.role);
        return (
          <section key={s.role} aria-labelledby={`servicio-${s.role}`}>
            <div
              data-hour={sky.hour}
              data-letters={sky.letter}
              className="over-sky relative isolate flex min-h-[125svh] items-start pt-[55svh] landscape:pt-[30svh]"
            >
              <div className="wrap">
                <h2 id={`servicio-${s.role}`} className="title-xl max-w-[11ch]">
                  {t(s.label)}
                </h2>
                <p className="lead mt-6 max-w-[30rem] font-medium">{t(s.benefit)}</p>
                <Link
                  to={localizePath(role.slug, locale)}
                  className="btn-line mt-7"
                >
                  {t(ui.home.explore)} {t(role.name)}
                </Link>
              </div>
            </div>

            <div
              data-hour={sky.hour}
              data-light="0"
              data-evidence
              className="wrap space-y-[14svh] pt-[6svh] pb-[18svh]"
            >
              {shots.map((e, i) => (
                <div
                  key={e.shot.src}
                  className={`w-full lg:w-[82%] ${i % 2 === 1 ? "lg:ml-auto" : ""}`}
                >
                  <ScreenshotFrame shot={e.shot} accent={roleAccent[e.role]} large />
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <section
        aria-labelledby="como-trabajo"
        data-hour="3"
        data-light="0"
        className="wrap py-[16svh]"
      >
        <h2 id="como-trabajo" className="title-lg">
          {t(landing.trustHeading)}
        </h2>
        <ul className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-3">
          {landing.trust.map((item) => (
            <li key={t(item)} className="border-t-2 border-text/40 pt-5 text-xl leading-snug font-medium">
              {t(item)}
            </li>
          ))}
        </ul>
        <p className="lead mt-16 text-text-muted">{t(landing.copilotNote)}</p>
      </section>

      <section
        aria-labelledby="sobre-mi"
        data-hour="4.8"
        data-light="0.1"
        className="wrap grid gap-x-16 gap-y-6 pt-[10svh] pb-[24svh] lg:grid-cols-[1fr_1.6fr]"
      >
        <h2 id="sobre-mi" className="title-lg">
          {t(ui.home.aboutHeading)}
        </h2>
        <div>
          <p className="text-xl leading-relaxed lg:text-2xl">{t(profile.intro)}</p>
          <Link to={localizePath("/sobre-mi", locale)} className="btn-line mt-7">
            {t(ui.home.readMore)}
          </Link>
        </div>
      </section>

      <Closing />
    </>
  );
}
