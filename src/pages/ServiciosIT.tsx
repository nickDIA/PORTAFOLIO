import { experienceByRole, projectsByRole } from "../data/content";
import { roleAccent } from "../lib/accent";
import RoleShell from "../components/role/RoleShell";
import ExperienceList from "../components/role/ExperienceList";
import ProjectView from "../components/role/ProjectView";
import NucleoDemo from "../components/role/NucleoDemo";
import ViajePeticion from "../components/role/ViajePeticion";

const accent = roleAccent.it;

export default function ServiciosIT() {
  const [nucleo] = projectsByRole("it");

  return (
    <RoleShell roleId="it">
      <ProjectView project={nucleo} accent={accent}>
        <div className="wrap space-y-6 pt-8">
          <NucleoDemo />
          <ViajePeticion />
        </div>
      </ProjectView>
      <ExperienceList items={experienceByRole("it")} accent={accent} />
    </RoleShell>
  );
}
