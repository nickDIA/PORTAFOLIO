import { projectsByRole } from "../data/content";
import { roleAccent } from "../lib/accent";
import { useT } from "../i18n/locale";
import { ui } from "../i18n/ui";
import RoleShell from "../components/role/RoleShell";
import ProjectView from "../components/role/ProjectView";
import ProjectCard from "../components/role/ProjectCard";

const accent = roleAccent.ai;

export default function IaAutomatizacion() {
  const t = useT();

  return (
    <RoleShell roleId="ai">
      {projectsByRole("ai").map((p) =>
        p.id === "alexa-skill" ? (
          <ProjectCard key={p.id} project={p} />
        ) : (
          <ProjectView key={p.id} project={p} accent={accent}>
            {/* El copiloto es la prueba viva: se abre desde aquí mismo */}
            {p.id === "copiloto-ia" && (
              <div className="wrap">
                <button
                  type="button"
                  className="btn-main"
                  onClick={() => window.dispatchEvent(new Event("copiloto:abrir"))}
                >
                  {t(ui.iaAutomatizacion.tryNow)}
                </button>
              </div>
            )}
          </ProjectView>
        ),
      )}
    </RoleShell>
  );
}
