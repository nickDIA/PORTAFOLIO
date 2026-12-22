import { landing, profile, isPending } from "../data/content";
import { useT } from "../i18n/locale";
import { ui } from "../i18n/ui";
import MainCta from "./MainCta";

/** Cierre de todas las páginas: vuelve a amanecer y las tres letras regresan. */
export default function Closing() {
  const t = useT();
  const links = [
    { label: "GitHub", href: profile.contact.github },
    { label: "LinkedIn", href: profile.contact.linkedin },
    { label: "Email", href: `mailto:${profile.contact.email}` },
    { label: t(ui.home.downloadCv), href: t(profile.contact.cvUrl), download: t(ui.home.cvFileName) },
  ].filter((l) => !isPending(l.href));

  return (
    <section
      aria-labelledby="contacto"
      data-hour="6.4"
      data-letters="DIA"
      className="flex min-h-svh flex-col justify-end pt-[55svh]"
    >
      <div className="over-water">
  <div className="wrap grid gap-x-16 gap-y-5 pb-20 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:pb-24">
          <div>
            <h2 id="contacto" className="title-hero">
              {t(landing.cta.heading)}
            </h2>
            <div className="mt-5 lg:mt-7">
              <MainCta />
            </div>
          </div>
          <div>
            <p className="font-semibold">{t(ui.home.contactHeading)}</p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(link.download ? { download: link.download } : {})}
                    {...(link.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="btn-line"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-text-muted">{t(ui.layout.footer)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
