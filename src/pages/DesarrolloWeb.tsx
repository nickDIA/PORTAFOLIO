import { experienceByRole, isPending, profile, projectsByRole } from "../data/content";
import { roleAccent } from "../lib/accent";
import { useT } from "../i18n/locale";
import { ui } from "../i18n/ui";
import RoleShell, { SectionLabel } from "../components/role/RoleShell";
import ExperienceList from "../components/role/ExperienceList";
import ProjectView from "../components/role/ProjectView";
import ProjectCard from "../components/role/ProjectCard";

const accent = roleAccent.web;

export default function DesarrolloWeb() {
  const t = useT();
  const github = profile.contact.github;

  return (
    <RoleShell roleId="web">
      {projectsByRole("web").map((p) =>
        p.screenshots.length > 0 ? (
          <ProjectView key={p.id} project={p} accent={accent} />
        ) : (
          <ProjectCard key={p.id} project={p} />
        ),
      )}

      <ExperienceList items={experienceByRole("web")} accent={accent} />

      {!isPending(github) && (
        <section aria-labelledby="codigo" className="wrap">
          <SectionLabel id="codigo">{t(ui.desarrolloWeb.codeHeading)}</SectionLabel>
          <p className="lead mt-4 text-text-muted">{t(ui.desarrolloWeb.codeParagraph)}</p>
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line mt-6"
          >
            {t(ui.desarrolloWeb.viewGithub)}
          </a>
        </section>
      )}
    </RoleShell>
  );
}
