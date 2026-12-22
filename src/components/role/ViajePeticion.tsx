import { useT } from "../../i18n/locale";
import { ui } from "../../i18n/ui";

/* ============================================================
   Mini-versión visual de "El viaje de una petición" (Núcleo).
   Una petición avanza por la traza; en la transacción se bifurca
   en dos escrituras simultáneas — cambio de estado y entrada de
   auditoría — que convergen en la respuesta: o ambas o ninguna.
   El diagrama es estático; solo el pulso se anima.
   ============================================================ */

const AMBER = "var(--color-signal-it)";

export default function ViajePeticion() {
  const t = useT();

  const stages = [
    { x: 40, y: 84, label: t(ui.viajePeticion.stagePeticion) },
    { x: 200, y: 84, label: t(ui.viajePeticion.stageValidacion) },
    { x: 360, y: 112, label: t(ui.viajePeticion.stageTransaccion) },
    { x: 640, y: 84, label: t(ui.viajePeticion.stageRespuesta) },
  ];

  return (
    <figure className="rounded-2xl bg-surface p-6 sm:p-10">
      {/* En pantallas angostas se desliza, para no encoger las etiquetas */}
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label={t(ui.viajePeticion.ariaLabel)}>
        <svg
          viewBox="0 0 720 150"
          className="h-auto w-full min-w-[40rem]"
          aria-hidden="true"
          focusable="false"
        >
          {/* Halo de las rutas */}
          <g stroke={AMBER} strokeWidth="2" fill="none" opacity="0.12">
            <path d="M40 60 H360" />
            <path d="M360 60 L385 35 H535 L560 60" />
            <path d="M360 60 L385 85 H535 L560 60" />
            <path d="M560 60 H640" />
          </g>

          {/* Trazas */}
          <path
            d="M40 60 H360"
            pathLength={1}
            stroke={AMBER}
            className="trace-path"
          />
          <path
            d="M360 60 L385 35 H535 L560 60"
            pathLength={1}
            stroke={AMBER}
            className="trace-path"
          />
          <path
            d="M360 60 L385 85 H535 L560 60"
            pathLength={1}
            stroke={AMBER}
            className="trace-path"
          />
          <path
            d="M560 60 H640"
            pathLength={1}
            stroke={AMBER}
            className="trace-path"
          />

          {/* Pulso en bucle recorriendo la ruta completa */}
          <path
            d="M40 60 H360 L385 35 H535 L560 60 H640"
            pathLength={1}
            stroke={AMBER}
            className="trace-pulse"
            style={{ animationDelay: "2.2s" }}
          />

          {/* Nodos de etapa */}
          {stages.map((s) => (
            <g key={s.label}>
              <circle
                cx={s.x}
                cy={60}
                r="5"
                fill="var(--color-ink)"
                stroke={AMBER}
                strokeWidth="2"
              />
              <text
                x={s.x}
                y={s.y}
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="13"
                fontFamily="var(--font-body)"
              >
                {s.label}
              </text>
            </g>
          ))}

          {/* Etiquetas de las dos escrituras atómicas */}
          <g
            fontFamily="var(--font-body)"
            fontSize="13"
          >
            <text x="460" y="26" textAnchor="middle" fill={AMBER}>
              {t(ui.viajePeticion.changeOfState)}
            </text>
            <text x="460" y="104" textAnchor="middle" fill={AMBER}>
              {t(ui.viajePeticion.auditEntry)}
            </text>
            <text x="460" y="64" textAnchor="middle" fill="var(--color-text-muted)">
              {t(ui.viajePeticion.atomic)}
            </text>
          </g>
        </svg>
      </div>

      <figcaption className="mt-4 text-text-muted">
        {t(ui.viajePeticion.caption)}
      </figcaption>
    </figure>
  );
}
