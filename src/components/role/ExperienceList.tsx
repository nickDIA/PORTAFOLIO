import type { Experience } from "../../data/content";
import type { Accent } from "../../lib/accent";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";
import { SectionLabel } from "./RoleShell";
import TechChips from "./TechChips";

export default function ExperienceList({
  items,
  accent,
}: {
  items: Experience[];
  accent: Accent;
}) {
  const t = useT();
  return (
    <section aria-labelledby="experiencia" className="wrap">
      <SectionLabel id="experiencia">{t(ui.serviciosIT.experienceHeading)}</SectionLabel>
      <ol className="mt-10 divide-y divide-text/20 border-y border-text/20">
        {items.map((e) => (
          <li key={e.id} className="grid gap-x-16 gap-y-3 py-8 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <h3 className="title-md">{t(e.organization)}</h3>
              <p className={`mt-2 font-semibold ${accent.text}`}>{t(e.title)}</p>
              <p className="text-text-muted">{t(e.period)}</p>
            </div>
            <div className="space-y-5">
              <p className="text-lg leading-relaxed">{t(e.description)}</p>
              <ul className="divide-y divide-text/20 border-t border-text/20">
                {e.highlights.map((h) => (
                  <li key={t(h)} className="py-3">
                    {t(h)}
                  </li>
                ))}
              </ul>
              {e.tech && <TechChips tech={e.tech} />}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
