import { useEffect, type ReactNode } from "react";
import { roles, type RoleId } from "../../data/content";
import { roleAccent } from "../../lib/accent";
import { roleSky } from "../../lib/daytime";
import { useDocumentTitle } from "../../lib/useDocumentTitle";
import { useT } from "../../i18n/locale";
import Closing from "../Closing";

interface Props {
  roleId: RoleId;
  children: ReactNode;
}

/**
 * Armazón de las páginas de rol: la hora del día y la letra que le
 * tocan, anillo de foco en su color y título del documento.
 */
export default function RoleShell({ roleId, children }: Props) {
  const t = useT();
  const role = roles.find((r) => r.id === roleId)!;
  const accent = roleAccent[roleId];
  const sky = roleSky[roleId];

  useDocumentTitle(t(role.name));

  /* El foco de teclado adopta el color de señal del rol */
  useEffect(() => {
    document.documentElement.style.setProperty("--focus-ring", accent.ring);
    return () => {
      document.documentElement.style.removeProperty("--focus-ring");
    };
  }, [accent.ring]);

  return (
    <>
      <header
        data-hour={sky.hour}
        data-letters={sky.letter}
        className="over-sky relative isolate flex min-h-svh items-start pt-[55svh] landscape:pt-[24svh] pb-[20svh]"
      >
        <div className="wrap">
          <h1 className="title-xl max-w-[12ch]">{t(role.name)}</h1>
          <p className="lead mt-6 max-w-[32rem] font-medium">{t(role.description)}</p>
        </div>
      </header>
      <div
        data-hour={sky.hour}
        data-light="0"
        className="space-y-[16svh] pt-[4svh] pb-[20svh]"
      >
        {children}
      </div>
      <Closing />
    </>
  );
}

/** Encabezado de sección de las páginas de rol. */
export function SectionLabel({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="title-lg">
      {children}
    </h2>
  );
}
