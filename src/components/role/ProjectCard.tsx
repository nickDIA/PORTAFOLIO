import type { Project } from "../../data/content";
import { useT } from "../../i18n/locale";
import TechChips from "./TechChips";
import ProjectLinks from "./ProjectLinks";

/** Proyecto sin capturas: solo lo esencial, en una columna. */
export default function ProjectCard({ project }: { project: Project }) {
  const t = useT();
  return (
    <article
      aria-labelledby={`proyecto-${project.id}`}
      className="wrap grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_1.15fr]"
    >
      <div>
        <h2 id={`proyecto-${project.id}`} className="title-md">
          {t(project.name)}
        </h2>
        <p className="mt-1 text-text-muted">{t(project.period)}</p>
      </div>
      <div className="space-y-4">
        <p className="text-lg leading-relaxed">{t(project.summary)}</p>
        <TechChips tech={project.tech} />
        <ProjectLinks links={project.links} />
      </div>
    </article>
  );
}
