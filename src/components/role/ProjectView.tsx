import type { ReactNode } from "react";
import type { Project } from "../../data/content";
import type { Accent } from "../../lib/accent";
import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";
import TechChips from "./TechChips";
import ScreenshotFrame from "./ScreenshotFrame";
import ProjectLinks from "./ProjectLinks";

interface Props {
  project: Project;
  accent: Accent;
  children?: ReactNode;
}

/** Un proyecto completo: qué es, cifras, decisiones y todas sus capturas. */
export default function ProjectView({ project, accent, children }: Props) {
  const t = useT();
  const id = `proyecto-${project.id}`;
  const shots = project.screenshots;

  return (
    <article aria-labelledby={id} className="space-y-12">
      <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 id={id} className="title-lg">
            {t(project.name)}
          </h2>
          <p className={`mt-4 font-semibold ${accent.text}`}>{t(project.title)}</p>
          <p className="text-text-muted">{t(project.period)}</p>
        </div>
        <p className="text-lg leading-relaxed lg:text-xl">{t(project.description)}</p>
      </div>

      {shots.length === 1 && (
        <div className="wrap">
          <ScreenshotFrame shot={shots[0]} accent={accent} large />
        </div>
      )}
      {shots.length > 1 && (
        <div
          className="reel"
          role="region"
          tabIndex={0}
          aria-label={`${t(ui.project.galleryLabel)} ${t(project.name)}`}
        >
          {shots.map((shot) => (
            <ScreenshotFrame key={shot.src} shot={shot} accent={accent} />
          ))}
        </div>
      )}

      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.15fr]">
        {project.metrics ? (
          <dl className="grid grid-cols-3 gap-x-4 self-start sm:gap-x-8">
            {project.metrics.map((m) => {
              /* «13 ms»: la unidad va pequeña para que no parta la cifra */
              const [value, unit] = m.value.split(" ");
              return (
                <div key={m.value} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-sm text-text-muted sm:text-base">{t(m.label)}</dt>
                  <dd className={`title-lg whitespace-nowrap tabular-nums ${accent.text}`}>
                    {value}
                    {unit && <span className="text-[0.45em]"> {unit}</span>}
                  </dd>
                </div>
              );
            })}
          </dl>
        ) : (
          <div className="hidden lg:block" />
        )}
        <div className="space-y-7">
          <ul className="divide-y divide-text/20 border-y border-text/20">
            {project.achievements.map((a) => (
              <li key={t(a)} className="py-3.5">
                {t(a)}
              </li>
            ))}
          </ul>
          <TechChips tech={project.tech} />
          <ProjectLinks links={project.links} />
        </div>
      </div>
      {children}
    </article>
  );
}
