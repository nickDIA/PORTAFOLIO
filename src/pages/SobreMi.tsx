import { about, profile } from "../data/content";
import { useT } from "../i18n/locale";
import { ui } from "../i18n/ui";
import Closing from "../components/Closing";
import { useDocumentTitle } from "../lib/useDocumentTitle";

/* La noche antes de que amanezca: es la página más quieta del sitio. */
export default function SobreMi() {
  const t = useT();
  useDocumentTitle(t(about.title));

  return (
    <>
      <header
        data-hour="4.8"
        data-letters="DIA"
        className="flex min-h-svh flex-col justify-end pt-[55svh]"
      >
        <div className="over-water">
  <div className="wrap grid gap-x-16 gap-y-6 pb-24 lg:grid-cols-[1fr_1.25fr] lg:items-end lg:pb-24">
            <h1 className="title-hero">{t(about.title)}</h1>
            <p className="lead">{t(about.intro)}</p>
          </div>
        </div>
      </header>

      <div data-hour="4.8" data-light="0" className="space-y-[16svh] pt-[8svh] pb-[20svh]">
        <section aria-label={t(ui.about.storiesLabel)} className="wrap">
          {about.stories.map((story) => (
            <article
              key={story.id}
              className="grid gap-x-16 gap-y-5 border-t border-text/20 py-12 lg:grid-cols-[1fr_1.25fr] lg:py-16"
            >
              <h2 className="title-lg text-[clamp(1.6rem,2.7vw,2.5rem)]">
                {t(story.heading)}
              </h2>
              <p className="max-w-[62ch] text-lg leading-relaxed">{t(story.body)}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="formacion" className="wrap">
          <h2 id="formacion" className="title-lg">
            {t(ui.about.credentialsHeading)}
          </h2>
          <ul className="mt-10 grid gap-x-16 gap-y-8 sm:grid-cols-2">
            {profile.credentials.map((c) => (
              <li key={t(c.heading)}>
                <h3 className="title-md">{t(c.heading)}</h3>
                <p className="mt-2 text-text-muted">{t(c.detail)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Closing />
    </>
  );
}
