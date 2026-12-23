import type { LocalizedText } from "../i18n/locale";
import { GITHUB_USER } from "./site";

/* ============================================================
   CONTENT.TS — FUENTE ÚNICA DE VERDAD
   ------------------------------------------------------------
   Todo el contenido del portafolio vive aquí: la UI lo consume
   directamente y el system prompt del copiloto IA se genera a
   partir de este mismo objeto.

   ► Bilingüe: todo campo de prosa es LocalizedText ({ es, en }).
     Los campos que NO se traducen (nombres de tecnología, IDs,
     slugs, URLs) se quedan como string plano.
   ► Los placeholders restantes están marcados como [[TODO: ...]].
     Busca "[[TODO" para encontrar lo que falta por rellenar —
     se dejan idénticos en ambos idiomas (son notas para ti, no
     para el visitante).
   ► Las rutas de imágenes apuntan a /public — coloca ahí tus
     capturas y actualiza los nombres.
   ► OJO: periodos y algunos nombres son borradores plausibles —
     verifica fechas, cifras y nombres antes de publicar.
   ============================================================ */

/* ----------------------------- Tipos ----------------------------- */

export type RoleId = "web" | "it" | "ai";

export interface Role {
  id: RoleId;
  slug: string; // ruta de la página (misma en ambos idiomas, bajo /en)
  name: LocalizedText;
  /** Token Tailwind del color de señal (clase generada por @theme) */
  signalToken: "signal-web" | "signal-it" | "signal-ai";
  tagline: LocalizedText;
  description: LocalizedText;
}

export interface ProjectLink {
  label: LocalizedText;
  url: string;
}

export interface Screenshot {
  src: string; // ruta relativa a /public
  alt: LocalizedText; // texto alternativo — obligatorio por accesibilidad
  caption?: LocalizedText;
}

export interface Project {
  id: string;
  role: RoleId;
  name: LocalizedText;
  title: LocalizedText; // puesto/cargo en el proyecto, ej. "Desarrollador full-stack"
  period: LocalizedText; // ej. "2024 — 2025"
  summary: LocalizedText; // 1-2 frases para tarjetas
  description: LocalizedText; // párrafo largo para la página de detalle
  achievements: LocalizedText[]; // logros medibles, con evidencia
  /** Cifras verificables que se muestran en grande. */
  metrics?: { value: string; label: LocalizedText }[];
  tech: string[]; // nombres de tecnología — no se traducen
  screenshots: Screenshot[];
  links: ProjectLink[];
  /** true = proyecto central de su rol (se muestra primero y más grande) */
  featured: boolean;
}

export interface Experience {
  id: string;
  role: RoleId;
  organization: LocalizedText;
  title: LocalizedText; // puesto/cargo, ej. "Encargado de Turno"
  period: LocalizedText;
  description: LocalizedText;
  highlights: LocalizedText[];
}

export interface LandingService {
  /** Rol técnico al que traduce este servicio — hereda color de señal y ruta. */
  role: RoleId;
  /** Nombre del servicio en lenguaje de cliente (el técnico vive en roles[]). */
  label: LocalizedText;
  benefit: LocalizedText;
}

export interface LandingEvidence {
  /** Rol cuyo color de señal enmarca la foto. */
  role: RoleId;
  shot: Screenshot;
}

export interface LandingContent {
  hero: {
    eyebrow: LocalizedText;
    headline: LocalizedText;
    sub: LocalizedText;
  };
  services: LandingService[];
  evidenceHeading: LocalizedText;
  evidence: LandingEvidence[];
  trustHeading: LocalizedText;
  trust: LocalizedText[];
  copilotNote: LocalizedText;
  cta: {
    heading: LocalizedText;
    whatsappLabel: LocalizedText;
    emailLabel: LocalizedText;
    /** Mensaje precargado del link wa.me. */
    whatsappMessage: LocalizedText;
  };
}

export interface AboutStory {
  id: string;
  heading: LocalizedText;
  body: LocalizedText;
}

export interface AboutContent {
  title: LocalizedText;
  intro: LocalizedText;
  stories: AboutStory[];
}

export interface Profile {
  name: string; // nombre propio — no se traduce
  title: LocalizedText;
  tagline: LocalizedText;
  intro: LocalizedText;
  location: LocalizedText;
  /** Formación, idiomas y reconocimientos. */
  credentials: { heading: LocalizedText; detail: LocalizedText }[];
  contact: {
    email: string;
    github: string;
    linkedin: string;
    /** Solo dígitos con código de país (ej. 52664...). Alimenta el link wa.me del CTA. */
    whatsapp: string;
    cvUrl: LocalizedText; // ruta al PDF en /public, uno por idioma
    cvNote: LocalizedText;
  };
}

/* ----------------------------- Perfil ----------------------------- */

export const profile: Profile = {
  name: "Dominick Ibarra Acedo",
  title: { es: "Ingeniero en Sistemas", en: "Systems Engineer" },
  tagline: {
    es: "Ingeniería con intención: datos que fluyen, transacciones sin cabos sueltos, interfaces que no excluyen a nadie — en las tres capas que un producto real necesita: web, redes e IA.",
    en: "Engineering with intention: data that flows, transactions that leave no loose ends, interfaces that exclude no one — across the three layers a real product needs: web, networking, and AI.",
  },
  intro: {
    es: "Quise hacer todo bien desde el inicio para no arrastrar deuda — terminé en parálisis por análisis. Aprendí lo contrario: solo haciendo las cosas se prepara mejor lo que sigue. Por eso trabajo en tres capas — web, redes e IA — con la misma disciplina en cada una.",
    en: "I wanted to get everything right from the start to avoid debt later — I ended up in analysis paralysis. I learned the opposite: only by doing the work do you prepare better for what comes next. That's why I work across three layers — web, networking, and AI — with the same discipline in each.",
  },
  location: {
    es: "Playas de Rosarito y Tijuana, México",
    en: "Playas de Rosarito and Tijuana, Mexico",
  },
  credentials: [
    {
      heading: {
        es: "Ingeniería en Sistemas Computacionales",
        en: "B.Eng. in Computer Systems",
      },
      detail: {
        es: "Graduado. Instituto Tecnológico de Tijuana, 2021 a 2026. Promedio de 92.72 sobre 100.",
        en: "Graduated. Instituto Tecnológico de Tijuana, 2021 to 2026. Grade average of 92.72 out of 100.",
      },
    },
    {
      heading: { es: "Innovatec 2023", en: "Innovatec 2023" },
      detail: {
        es: "Segundo lugar en la competencia de pósters científicos.",
        en: "Second place in the scientific poster competition.",
      },
    },
    {
      heading: { es: "Español e inglés", en: "Spanish and English" },
      detail: {
        es: "Español nativo, inglés avanzado (C1).",
        en: "Native Spanish, advanced English (C1).",
      },
    },
    {
      heading: { es: "AWS Solutions Architect Associate", en: "AWS Solutions Architect Associate" },
      detail: {
        es: "En preparación para la certificación SAA-C03.",
        en: "Preparing for the SAA-C03 certification.",
      },
    },
  ],
  contact: {
    email: "dominickomg@gmail.com",
    github: `https://github.com/${GITHUB_USER}`,
    linkedin: "https://www.linkedin.com/in/dominick-ia",
    /* Mientras sea [[TODO, el CTA de la landing cae a email automáticamente. */
    whatsapp: "526611259411",
    cvUrl: { es: "/cv.pdf", en: "/cv-en.pdf" },
    cvNote: {
      es: "Versiones adaptadas por rol disponibles bajo solicitud",
      en: "Role-tailored versions available on request",
    },
  },
};

/* ----------------------------- Roles ----------------------------- */

export const roles: Role[] = [
  {
    id: "web",
    slug: "/desarrollo-web",
    name: { es: "Desarrollo Web", en: "Web Development" },
    signalToken: "signal-web",
    tagline: {
      es: "Interfaces accesibles, rápidas y en tiempo real",
      en: "Accessible, fast, real-time interfaces",
    },
    description: {
      es: "Construyo aplicaciones web donde la accesibilidad no es un extra: React moderno, WCAG 2.1 desde el diseño, y streaming en tiempo real cuando la experiencia lo pide.",
      en: "I build web applications where accessibility isn't an afterthought: modern React, WCAG 2.1 from the design stage, and real-time streaming when the experience calls for it.",
    },
  },
  {
    id: "it",
    slug: "/servicios-it",
    name: { es: "Servicios IT", en: "IT Services" },
    signalToken: "signal-it",
    tagline: {
      es: "Infraestructura que nadie nota porque no falla",
      en: "Infrastructure nobody notices because it doesn't fail",
    },
    description: {
      es: "Soporte, redes e inventario en entornos reales — desde más de 300 equipos de un ayuntamiento hasta clientes freelance — con liderazgo operativo en piso, no solo en papel.",
      en: "Support, networking, and inventory in real environments — from 300+ machines at a city government office to freelance clients — with operational leadership on the floor, not just on paper.",
    },
  },
  {
    id: "ai",
    slug: "/ia-automatizacion",
    name: { es: "IA & Automatización", en: "AI & Automation" },
    signalToken: "signal-ai",
    tagline: {
      es: "IA integrada en productos, no solo en prompts",
      en: "AI integrated into products, not just prompts",
    },
    description: {
      es: "Integro modelos de lenguaje en aplicaciones reales: streaming SSE, prompt engineering aplicado, pipelines de generación y control de costos en producción.",
      en: "I integrate language models into real applications: SSE streaming, applied prompt engineering, generation pipelines, and cost control in production.",
    },
  },
];

/* ----------------------------- Proyectos ----------------------------- */

export const projects: Project[] = [
  /* ---------- Desarrollo Web ---------- */
  {
    id: "nautylab",
    role: "web",
    name: { es: "Nautylab", en: "Nautylab" },
    title: {
      es: "Front-end completo e integración de IA, en equipo de dos",
      en: "Full front end and AI integration, in a team of two",
    },
    period: { es: "Enero a junio de 2026", en: "January to June 2026" },
    summary: {
      es: "Plataforma educativa para niños neurodivergentes: cuentos ilustrados que la IA escribe con ellos, tutores por materia y nueve ajustes de accesibilidad.",
      en: "Learning platform for neurodivergent children: illustrated stories the AI writes with them, subject tutors, and nine accessibility settings.",
    },
    description: {
      es: "Un niño elige género, personaje, lugar y tema, y Nauty, el robot guía, le narra un cuento con ilustración propia. También hay tutores de español, matemáticas y uno general que responden mientras escriben. Construí toda la interfaz en React 19 y el panel de accesibilidad que la acompaña en cada pantalla. Fue mi residencia profesional en el TecNM Tijuana.",
      en: "A child picks a genre, a character, a place, and a theme, and Nauty, the robot guide, narrates a story with its own illustration. There are also Spanish, math, and general tutors that answer as they type. I built the entire interface in React 19 and the accessibility panel that follows it on every screen. It was my professional residency at TecNM Tijuana.",
    },
    achievements: [
      {
        es: "Nueve funciones de accesibilidad WCAG 2.1: fuente amigable, alto contraste, modo calma, guía de lectura y perfiles de color, entre otras",
        en: "Nine WCAG 2.1 accessibility features: friendly font, high contrast, calm mode, reading guide, and color profiles, among others",
      },
      {
        es: "Cuentos y respuestas de Gemini 2.5 Flash que aparecen en tiempo real con streaming SSE",
        en: "Gemini 2.5 Flash stories and answers that appear in real time over SSE streaming",
      },
      {
        es: "Backend en producción sobre una Raspberry Pi 4 con MongoDB y autenticación segura",
        en: "Production backend on a Raspberry Pi 4 with MongoDB and secure authentication",
      },
      {
        es: "Arquitectura documentada en 13 fases y 11 decisiones técnicas (ADR)",
        en: "Architecture documented across 13 phases and 11 technical decisions (ADRs)",
      },
    ],
    metrics: [
      { value: "9", label: { es: "ajustes de accesibilidad", en: "accessibility settings" } },
      { value: "4", label: { es: "módulos de aprendizaje", en: "learning modules" } },
      { value: "11", label: { es: "decisiones técnicas documentadas", en: "documented technical decisions" } },
    ],
    tech: [
      "React 19",
      "Vite",
      "WCAG 2.1",
      "Gemini 2.5 Flash",
      "SSE",
      "FastAPI",
      "MongoDB",
      "Raspberry Pi",
      "Cloudflare Pages",
    ],
    screenshots: [
      {
        src: "/screenshots/nautylab-cuento.webp",
        alt: {
          es: "Lector de cuentos de Nautylab con la ilustración de un dragón y la narración de Nauty",
          en: "Nautylab's story reader with an illustrated dragon and Nauty's narration",
        },
        caption: {
          es: "El cuento terminado, con ilustración generada para esa historia",
          en: "The finished story, with an illustration generated for it",
        },
      },
      {
        src: "/screenshots/nautylab-inicio.webp",
        alt: {
          es: "Página de inicio de Nautylab con el robot Nauty y el lema Educación que se adapta a tu aprendizaje",
          en: "Nautylab's home page with Nauty the robot and the line Education that adapts to your learning",
        },
        caption: { es: "Página de inicio", en: "Home page" },
      },
      {
        src: "/screenshots/nautylab-accesibilidad.webp",
        alt: {
          es: "Panel de accesibilidad de Nautylab con tamaño de texto, fuente amigable, alto contraste y modo calma",
          en: "Nautylab's accessibility panel with text size, friendly font, high contrast, and calm mode",
        },
        caption: {
          es: "Panel de accesibilidad, disponible en todas las pantallas",
          en: "Accessibility panel, available on every screen",
        },
      },
      {
        src: "/screenshots/nautylab-pasos.webp",
        alt: {
          es: "Asistente de creación de cuentos, en el paso de elegir el lugar de la aventura",
          en: "Story-creation wizard, at the step of choosing the adventure's setting",
        },
        caption: {
          es: "El niño arma su historia en cuatro pasos",
          en: "Children build their story in four steps",
        },
      },
      {
        src: "/screenshots/nautylab-resumen.webp",
        alt: {
          es: "Resumen final del cuento: aventura, dragón amistoso, isla escondida y magia",
          en: "Final story summary: adventure, friendly dragon, hidden island, and magic",
        },
        caption: {
          es: "Resumen antes de generar el cuento",
          en: "Summary before generating the story",
        },
      },
    ],
    /* Proyecto de residencia profesional — el código no es de mi propiedad,
       así que no hay repositorio ni demo pública que enlazar. */
    links: [],
    featured: true,
  },
  {
    id: "malavida",
    role: "web",
    name: { es: "Malavida", en: "Malavida" },
    title: { es: "Diseño y desarrollo full-stack", en: "Full-stack design and development" },
    period: { es: "2026, en desarrollo", en: "2026, in development" },
    summary: {
      es: "Citas y catálogo para un artista con tres oficios: barbería, tatuaje y obra original. Un solo calendario, sin dobles reservas.",
      en: "Booking and catalog for an artist with three trades: barbering, tattooing, and original art. One calendar, no double bookings.",
    },
    description: {
      es: "El cliente agenda en tres pasos, sin crear cuenta, y recibe un código para consultar o cancelar. Los tatuajes siguen otro camino: envía su idea con referencias, recibe una cotización y después se reserva la sesión. El artista maneja todo desde su panel: agenda, solicitudes, obra, productos y horarios. Diseñé la interfaz en blanco y negro estricto; el único color aparece al abrir una obra.",
      en: "Customers book in three steps, with no account, and get a code to look up or cancel. Tattoos take another path: they send an idea with references, receive a quote, and then the session is booked. The artist runs everything from one panel: schedule, requests, artwork, products, and hours. I designed it in strict black and white; the only color appears when you open a piece of art.",
    },
    achievements: [
      {
        es: "Reserva atómica: si dos personas piden el mismo horario al mismo tiempo, solo una lo obtiene",
        en: "Atomic booking: if two people request the same slot at the same time, only one gets it",
      },
      {
        es: "Barbería y tatuaje comparten calendario, así una sesión larga bloquea los cortes de ese día",
        en: "Barbering and tattooing share a calendar, so a long session blocks that day's haircuts",
      },
      {
        es: "Recordatorios por WhatsApp con el mensaje ya escrito, desde la agenda",
        en: "WhatsApp reminders with the message already written, straight from the schedule",
      },
    ],
    metrics: [
      { value: "3", label: { es: "pasos para agendar", en: "steps to book" } },
      { value: "0", label: { es: "cuentas que crear", en: "accounts to create" } },
    ],
    tech: ["React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Drizzle ORM", "SQLite"],
    screenshots: [
      {
        src: "/screenshots/malavida-inicio.webp",
        alt: {
          es: "Portada de Malavida en blanco y negro: un solo artista, tres oficios",
          en: "Malavida's black and white home page: one artist, three trades",
        },
        caption: { es: "Portada del estudio", en: "Studio home page" },
      },
      {
        src: "/screenshots/malavida-agendar.webp",
        alt: {
          es: "Paso de fecha y hora con los horarios disponibles para un corte con barba",
          en: "Date and time step showing the open slots for a haircut and beard trim",
        },
        caption: {
          es: "Solo se muestran los horarios que de verdad están libres",
          en: "Only slots that are actually free are shown",
        },
      },
      {
        src: "/screenshots/malavida-agenda.webp",
        alt: {
          es: "Agenda del artista con tres citas de ejemplo y botones para recordar, completar o cancelar",
          en: "The artist's schedule with three sample bookings and buttons to remind, complete, or cancel",
        },
        caption: { es: "Agenda del artista, con datos de ejemplo", en: "The artist's schedule, with sample data" },
      },
      {
        src: "/screenshots/malavida-tatuaje.webp",
        alt: {
          es: "Página de tatuaje que explica el proceso: solicita, cotizo, agendamos",
          en: "Tattoo page explaining the process: request, quote, schedule",
        },
        caption: { es: "El tatuaje se cotiza antes de agendarse", en: "Tattoos are quoted before they are booked" },
      },
    ],
    links: [],
    featured: false,
  },
  {
    id: "gestor-inventario",
    role: "web",
    name: { es: "Gestor de Inventario", en: "Inventory Manager" },
    title: { es: "Desarrollador", en: "Developer" },
    period: { es: "2022", en: "2022" },
    summary: {
      es: "Control de inventario en Angular para una distribuidora: altas, movimientos e historial por producto.",
      en: "Inventory control in Angular for a distributor: new items, movements, and a history per product.",
    },
    description: {
      es: "Gestión de inventario con lo esencial bien hecho: altas, bajas, movimientos entre ubicaciones y un historial que responde la pregunta clave de cualquier inventario: qué cambió, cuándo y quién lo hizo.",
      en: "Inventory management with the essentials done right: additions, removals, movements between locations, and a history that answers the key question of any inventory: what changed, when, and who did it.",
    },
    achievements: [
      {
        es: "Historial de movimientos consultable por producto",
        en: "Movement history queryable by product",
      },
      {
        es: "Búsqueda y filtrado pensados para catálogos que crecen",
        en: "Search and filtering designed for growing catalogs",
      },
    ],
    tech: ["Angular", "TypeScript"],
    screenshots: [],
    links: [],
    featured: false,
  },

  /* ---------- Servicios IT ---------- */
  {
    id: "nucleo",
    role: "it",
    name: { es: "Núcleo", en: "Núcleo" },
    title: {
      es: "Diseño y desarrollo del sistema",
      en: "System design and development",
    },
    period: { es: "2026", en: "2026" },
    summary: {
      es: "Plataforma para que un proveedor de IT administre los equipos, tickets y contratos de todos sus clientes, con cada cambio auditado.",
      en: "A platform for an IT provider to manage the equipment, tickets, and contracts of all its clients, with every change audited.",
    },
    description: {
      es: "Núcleo nace de algo que viví gestionando inventario: si registrar un cambio es opcional, el cambio se pierde. Aquí el nuevo estado de un equipo y su registro de auditoría se guardan en la misma transacción, o no se guarda ninguno. Alrededor de eso hay un tablero de tickets con alertas de tiempo de respuesta, roles de usuario y actualización en vivo: si otro técnico mueve un ticket, tu pantalla se entera sola.",
      en: "Núcleo comes from something I lived while managing inventory: if logging a change is optional, the change gets lost. Here an asset's new status and its audit entry are saved in the same transaction, or neither is. Around that there is a ticket board with response-time alerts, user roles, and live updates: if another technician moves a ticket, your screen finds out on its own.",
    },
    achievements: [
      {
        es: "Auditoría transaccional: el cambio y su registro se confirman juntos o se revierten juntos",
        en: "Transactional auditing: the change and its record commit together or roll back together",
      },
      {
        es: "Lista de tickets de 85 MB y 9.6 s a 8.3 KB y 13 ms, medido con 200 mil tickets de prueba",
        en: "Ticket listing from 85 MB and 9.6 s down to 8.3 KB and 13 ms, measured with 200,000 test tickets",
      },
      {
        es: "Alertas de SLA: ámbar al 80 % del tiempo contratado, rojo al vencerse",
        en: "SLA alerts: amber at 80% of the contracted time, red once it expires",
      },
      {
        es: "Seis pantallas sin violaciones WCAG 2 AA y Lighthouse en cada cambio",
        en: "Six screens with no WCAG 2 AA violations, and Lighthouse on every change",
      },
    ],
    metrics: [
      { value: "13 ms", label: { es: "para listar tickets; antes, 9.6 s", en: "to list tickets; it used to take 9.6 s" } },
      { value: "99", label: { es: "pruebas del backend", en: "backend tests" } },
      { value: "3", label: { es: "roles de acceso", en: "access roles" } },
    ],
    tech: [
      "Angular 19",
      "C# / .NET 10",
      "ASP.NET Core",
      "EF Core",
      "SQL Server",
      "SignalR",
      "JWT",
      "GitHub Actions",
    ],
    screenshots: [
      {
        src: "/screenshots/nucleo-tickets.webp",
        alt: {
          es: "Tablero kanban de Núcleo con tickets abiertos, en progreso, resueltos, cerrados y cancelados, y alertas de SLA",
          en: "Núcleo's kanban board with open, in-progress, resolved, closed, and canceled tickets, plus SLA alerts",
        },
        caption: {
          es: "Tablero de tickets con alertas de tiempo de respuesta",
          en: "Ticket board with response-time alerts",
        },
      },
      {
        src: "/screenshots/nucleo-auditoria.webp",
        alt: {
          es: "Lista de activos con el historial de una computadora: quién cambió su estado, cuándo y por qué",
          en: "Asset list with a computer's history: who changed its status, when, and why",
        },
        caption: {
          es: "Historial de un equipo: qué cambió, cuándo, por qué y quién",
          en: "An asset's history: what changed, when, why, and who did it",
        },
      },
      {
        src: "/screenshots/nucleo-dashboard.webp",
        alt: {
          es: "Panel principal con tickets abiertos, activos gestionados, clientes e ingreso mensual",
          en: "Main dashboard with open tickets, managed assets, clients, and monthly revenue",
        },
        caption: { es: "Resumen de la operación, con datos de ejemplo", en: "Operations summary, with sample data" },
      },
    ],
    links: [],
    featured: true,
  },

  /* ---------- IA & Automatización ---------- */
  {
    id: "copiloto-ia",
    role: "ai",
    name: { es: "Copiloto IA del portafolio", en: "Portfolio AI Copilot" },
    title: {
      es: "Diseño e implementación de principio a fin",
      en: "End-to-end design and implementation",
    },
    period: { es: "2026", en: "2026" },
    summary: {
      es: "Un asistente real, integrado en este sitio, que responde sobre mi experiencia con los mismos datos que estás leyendo.",
      en: "A real assistant, built into this site, that answers questions about my experience using the same data you are reading.",
    },
    description: {
      es: "Cloudflare Worker como proxy a la API de Gemini: la API key vive como secret en el Worker y nunca toca el cliente. Las instrucciones del asistente se generan desde el archivo de datos del sitio, así las respuestas quedan ancladas a hechos verificables. Los límites (15 mensajes por sesión, 512 tokens de salida, validación estricta del historial) se aplican en el servidor, no solo en la interfaz: control de costo y abuso desde el diseño.",
      en: "A Cloudflare Worker proxies the Gemini API: the API key lives as a Worker secret and never touches the client. The assistant's instructions are generated from the site's data file, so answers stay anchored to verifiable facts. The limits (15 messages per session, 512 output tokens, strict history validation) are enforced on the server, not just in the interface: cost and abuse control by design.",
    },
    achievements: [
      {
        es: "La API key nunca llega al navegador: vive como secret en el Worker",
        en: "The API key never reaches the browser: it lives as a secret in the Worker",
      },
      {
        es: "Respuestas ancladas a datos reales, generadas desde la misma fuente que alimenta el sitio",
        en: "Answers grounded in real data, generated from the same source that feeds the site",
      },
      {
        es: "Límites de mensajes y de salida aplicados en el servidor para controlar el costo",
        en: "Message and output limits enforced on the server to control cost",
      },
    ],
    tech: ["Gemini API", "Cloudflare Workers", "TypeScript", "SSE"],
    screenshots: [],
    links: [],
    featured: true,
  },
  {
    id: "integracion-gemini",
    role: "ai",
    name: {
      es: "La IA dentro de Nautylab",
      en: "The AI inside Nautylab",
    },
    title: { es: "Integración de modelos de lenguaje e imagen", en: "Language and image model integration" },
    period: { es: "2026", en: "2026" },
    summary: {
      es: "Gemini 2.5 Flash con respuestas en tiempo real y un proceso de dos etapas para ilustrar cada cuento.",
      en: "Gemini 2.5 Flash with real-time answers and a two-stage process to illustrate every story.",
    },
    description: {
      es: "El tutor responde palabra por palabra, sin esperar el texto completo. Para ilustrar un cuento trabajan dos modelos: Gemini lee la historia entera y describe la escena (personaje, lugar, objetos, paleta), y con esa descripción un segundo modelo en Cloudflare Workers AI pinta la imagen. Las instrucciones de sistema mantienen el tono y el alcance adecuados para niños.",
      en: "The tutor answers word by word, without waiting for the full text. Two models work together to illustrate a story: Gemini reads the whole thing and describes the scene (character, setting, objects, palette), and a second model on Cloudflare Workers AI paints the image from that description. System instructions keep the tone and scope right for children.",
    },
    achievements: [
      {
        es: "Respuestas en tiempo real con streaming SSE",
        en: "Real-time answers with SSE streaming",
      },
      {
        es: "Ilustración en dos etapas: un modelo describe la escena y otro la pinta",
        en: "Two-stage illustration: one model describes the scene and another paints it",
      },
      {
        es: "Tono y alcance definidos por instrucciones de sistema, probados con el producto real",
        en: "Tone and scope set by system instructions, tested with the real product",
      },
    ],
    tech: ["Gemini 2.5 Flash", "SSE", "Prompt engineering", "Cloudflare Workers AI", "Flux Schnell"],
    screenshots: [
      {
        src: "/screenshots/nautylab-tutor.webp",
        alt: {
          es: "Chat del tutor de Español respondiendo la pregunta de un estudiante sobre qué es una sílaba",
          en: "Spanish tutor chat answering a student's question about what a syllable is",
        },
        caption: {
          es: "El tutor de Español explica qué es una sílaba",
          en: "The Spanish tutor explains what a syllable is",
        },
      },
    ],
    links: [],
    featured: false,
  },
  {
    id: "alexa-skill",
    role: "ai",
    name: { es: "Cuenta Cuentos para Alexa", en: "Cuenta Cuentos for Alexa" },
    title: { es: "Desarrollador", en: "Developer" },
    period: { es: "2025", en: "2025" },
    summary: {
      es: "Una skill de voz en Python que narra cuentos y conversa con quien la escucha. La presenté en Innovatec 2025.",
      en: "A voice skill in Python that tells stories and talks with whoever is listening. I presented it at Innovatec 2025.",
    },
    description: {
      es: "Una skill desarrollada en Python con el Alexa Skills Kit y APL para las pantallas: define intents, procesa lo que dice el usuario y construye respuestas habladas. Fue mi primer contacto con interfaces conversacionales; diseñar para voz obliga a pensar en el diálogo, no en pantallas.",
      en: "A skill built in Python with the Alexa Skills Kit, plus APL for screens: it defines intents, processes what the user says, and builds spoken responses. It was my first contact with conversational interfaces; designing for voice makes you think about dialogue, not screens.",
    },
    achievements: [
      {
        es: "Manejo de intents y slots para conversaciones de varios turnos",
        en: "Intent and slot handling for multi-turn conversations",
      },
      {
        es: "Presentada en Innovatec 2025",
        en: "Presented at Innovatec 2025",
      },
    ],
    tech: ["Python", "Alexa Skills Kit", "APL"],
    screenshots: [],
    links: [],
    featured: false,
  },
];

/* ----------------------------- Experiencia ----------------------------- */
/* Fuente: CV_Dominick_Ibarra_ES (diciembre de 2026). */

export const experience: Experience[] = [
  {
    id: "emporio-automotriz",
    role: "it",
    organization: {
      es: "Emporio Automotriz de Tijuana",
      en: "Emporio Automotriz de Tijuana",
    },
    title: { es: "Analista de soporte TI", en: "IT Support Analyst" },
    period: { es: "Noviembre de 2026 a la fecha", en: "November 2026 to present" },
    description: {
      es: "Atiendo unas 86 solicitudes de soporte al mes, de usuarios y sistemas, en una concesionaria multimarca con taller de servicio.",
      en: "I handle about 86 support requests a month, covering users and systems, at a multi-brand car dealership with a service shop.",
    },
    highlights: [
      {
        es: "Preparación, actualización y mantenimiento de los equipos de diagnóstico automotriz VAS/ODIS del taller",
        en: "Setup, updates, and maintenance of the shop's VAS/ODIS vehicle diagnostic equipment",
      },
      {
        es: "Administración de usuarios y equipos del dominio en Active Directory",
        en: "Management of domain users and computers in Active Directory",
      },
      {
        es: "Soporte al CRM de la agencia, integrado con Salesforce",
        en: "Support for the dealership's CRM, which is integrated with Salesforce",
      },
      {
        es: "En desarrollo: aplicación web para que el cliente autorice o rechace desde su celular cada concepto del presupuesto del taller, hoy gestionado con Excel y WhatsApp",
        en: "In development: a web application that will let customers approve or decline each item of a service estimate from their phone, a process now handled with Excel and WhatsApp",
      },
      {
        es: "Arquitectura de esa aplicación sobre la infraestructura existente: máquina virtual Ubuntu, panel de asesores en red local y página del cliente publicada con Cloudflare Tunnel",
        en: "Architecture for that application on the existing infrastructure: an Ubuntu virtual machine, an advisor dashboard on the local network, and a customer page published through Cloudflare Tunnel",
      },
      {
        es: "Tecnologías: Active Directory, Windows Server, VAS/ODIS, Ubuntu, Python, FastAPI, PostgreSQL, React y Cloudflare Tunnel",
        en: "Technologies: Active Directory, Windows Server, VAS/ODIS, Ubuntu, Python, FastAPI, PostgreSQL, React, and Cloudflare Tunnel",
      },
    ],
  },
  {
    id: "android-contrato",
    role: "web",
    organization: {
      es: "Empresa de taxis y transporte, Rosarito",
      en: "Taxi and transport company, Rosarito",
    },
    title: { es: "Desarrollador Android, por contrato", en: "Android Developer, contract" },
    period: { es: "Agosto y septiembre de 2026", en: "August and September 2026" },
    description: {
      es: "Desarrollo y corrección del front-end de la app Android de pasajeros.",
      en: "Front-end development and fixes for the passenger Android app.",
    },
    highlights: [
      {
        es: "Java y Kotlin, dentro del repositorio GitLab de la empresa",
        en: "Java and Kotlin, working in the company's GitLab repository",
      },
    ],
  },
  {
    id: "freelance-it",
    role: "it",
    organization: {
      es: "Independiente, para pymes de Rosarito y Tijuana",
      en: "Independent, for small businesses in Rosarito and Tijuana",
    },
    title: { es: "Servicios IT y desarrollo", en: "IT services and development" },
    period: { es: "2021 a la fecha", en: "2021 to present" },
    description: {
      es: "Funciono como el departamento de IT externo de cada negocio: redes, equipos y soluciones web a medida, de la idea a producción.",
      en: "I work as each business's outside IT department: networks, equipment, and custom web solutions, from idea to production.",
    },
    highlights: [
      {
        es: "Cableado estructurado, nodos de red, configuración de routers y mantenimiento de equipos",
        en: "Structured cabling, network nodes, router configuration, and equipment maintenance",
      },
      {
        es: "Script de diagnóstico y plantillas de reporte propias para evaluar cada infraestructura",
        en: "My own diagnostic script and report templates to assess each infrastructure",
      },
    ],
  },
  {
    id: "ayuntamiento",
    role: "it",
    organization: {
      es: "Ayuntamiento de Playas de Rosarito",
      en: "City of Playas de Rosarito",
    },
    title: { es: "Soporte técnico y desarrollo", en: "IT support and development" },
    period: { es: "2020 a 2021", en: "2020 to 2021" },
    description: {
      es: "Mantenimiento de más de 300 equipos e instalación de red en las oficinas municipales.",
      en: "Maintenance of 300+ computers and network installation across the municipal offices.",
    },
    highlights: [
      {
        es: "Cableado, nodos y routers en oficinas en operación",
        en: "Cabling, nodes, and routers in working offices",
      },
      {
        es: "Aplicación en Angular para el inventario de cómputo del departamento de Informática",
        en: "Angular application for the IT department's computer inventory",
      },
    ],
  },
  {
    id: "liderazgo-operativo",
    role: "it",
    organization: { es: "Tienda de conveniencia", en: "Convenience store" },
    title: { es: "Encargado de turno", en: "Shift supervisor" },
    period: { es: "2017 a 2019", en: "2017 to 2019" },
    description: {
      es: "Personal, inventario y manejo de valores, con la gente enfrente y no desde un escritorio.",
      en: "Staff, inventory, and cash handling, face to face and not from a desk.",
    },
    highlights: [
      {
        es: "Promovido a encargado de tienda propia después de un año, por desempeño",
        en: "Promoted to run my own store after one year, based on performance",
      },
    ],
  },
];

/* ----------------------------- Landing ----------------------------- */
/* La raíz (/) es la carta de presentación para CLIENTES — lenguaje de
   beneficio, no de ingeniería. La profundidad técnica para reclutadores
   vive en las páginas de rol, a un clic desde cada tarjeta de servicio.
   Las fotos de la galería usan la ruta REAL esperada: mientras el archivo
   no exista en /public, ScreenshotFrame muestra el marco pendiente con esa
   ruta; al soltar la foto ahí, aparece sola sin tocar código. */

export const landing: LandingContent = {
  hero: {
    eyebrow: {
      es: "Servicios de tecnología en Rosarito y Tijuana",
      en: "Technology services in Rosarito and Tijuana",
    },
    headline: {
      es: "Tecnología que trabaja para ti",
      en: "Technology that works for you",
    },
    sub: {
      es: "Páginas web, soporte de equipos y redes, y automatización con IA — para negocios y personas que necesitan que las cosas simplemente funcionen.",
      en: "Websites, computer and network support, and AI automation — for businesses and people who need things to simply work.",
    },
  },

  services: [
    {
      role: "web",
      label: { es: "Tu negocio en internet", en: "Your business online" },
      benefit: {
        es: "Páginas y aplicaciones web rápidas, que se ven bien en el celular y que cualquier persona puede usar.",
        en: "Fast websites and web applications that look great on a phone and anyone can use.",
      },
    },
    {
      role: "it",
      label: {
        es: "Equipos y redes que funcionan",
        en: "Computers and networks that work",
      },
      benefit: {
        es: "Mantenimiento, reparación, redes e inventario de equipo — para que la tecnología no detenga tu operación.",
        en: "Maintenance, repair, networking, and equipment inventory — so technology never stops your operation.",
      },
    },
    {
      role: "ai",
      label: { es: "Automatización e IA", en: "Automation & AI" },
      benefit: {
        es: "Procesos repetitivos que se hacen solos y asistentes de IA que responden por ti — menos errores, más tiempo.",
        en: "Repetitive processes that run themselves and AI assistants that answer for you — fewer errors, more time.",
      },
    },
  ],

  evidenceHeading: { es: "Trabajo real", en: "Real work" },
  evidence: [
    {
      role: "web",
      shot: {
        src: "/screenshots/nautylab-cuento.webp",
        alt: {
          es: "Lector de cuentos de Nautylab con la ilustración de un dragón y la narración del robot guía",
          en: "Nautylab's story reader with an illustrated dragon and the robot guide's narration",
        },
        caption: {
          es: "Nautylab: cuentos ilustrados que la IA escribe con los niños",
          en: "Nautylab: illustrated stories the AI writes with children",
        },
      },
    },
    {
      role: "web",
      shot: {
        src: "/screenshots/malavida-agendar.webp",
        alt: {
          es: "Página para agendar en Malavida con los horarios libres de un día",
          en: "Malavida booking page with a day's open slots",
        },
        caption: {
          es: "Malavida: citas en tres pasos para un estudio de barbería y tatuaje",
          en: "Malavida: three-step booking for a barber and tattoo studio",
        },
      },
    },
    {
      role: "it",
      shot: {
        src: "/screenshots/nucleo-tickets.webp",
        alt: {
          es: "Tablero de tickets de Núcleo con alertas de tiempo de respuesta",
          en: "Núcleo's ticket board with response-time alerts",
        },
        caption: {
          es: "Núcleo: cada solicitud de soporte, con su reloj corriendo",
          en: "Núcleo: every support request, with its clock running",
        },
      },
    },
    {
      role: "it",
      shot: {
        src: "/screenshots/nucleo-auditoria.webp",
        alt: {
          es: "Historial de una computadora en Núcleo: quién cambió su estado, cuándo y por qué",
          en: "A computer's history in Núcleo: who changed its status, when, and why",
        },
        caption: {
          es: "Y cada equipo, con su historial completo",
          en: "And every machine, with its full history",
        },
      },
    },
    {
      role: "ai",
      shot: {
        src: "/screenshots/nautylab-tutor.webp",
        alt: {
          es: "Tutor de Español de Nautylab explicando a un estudiante qué es una sílaba",
          en: "Nautylab's Spanish tutor explaining what a syllable is to a student",
        },
        caption: {
          es: "Un tutor con IA que responde mientras el alumno espera",
          en: "An AI tutor that answers while the student waits",
        },
      },
    },
  ],

  trustHeading: { es: "Cómo trabajo", en: "How I work" },
  trust: [
    {
      es: "Explico sin tecnicismos — siempre sabrás qué se hizo y por qué.",
      en: "I explain without jargon — you'll always know what was done and why.",
    },
    {
      es: "Diagnóstico honesto: reparar cuando conviene, reemplazar cuando no.",
      en: "Honest diagnostics: repair when it makes sense, replace when it doesn't.",
    },
    {
      es: "Trabajo documentado: cada cambio queda registrado.",
      en: "Documented work: every change is on record.",
    },
  ],

  copilotNote: {
    es: "¿Tienes dudas? Pregúntale a mi asistente de IA — está en la esquina inferior derecha. Es una muestra en vivo de lo que puedo construir para tu negocio.",
    en: "Questions? Ask my AI assistant — it's in the bottom-right corner. It's a live sample of what I can build for your business.",
  },

  cta: {
    heading: { es: "Cuéntame qué necesitas", en: "Tell me what you need" },
    whatsappLabel: { es: "Escríbeme por WhatsApp", en: "Message me on WhatsApp" },
    emailLabel: { es: "Escríbeme un correo", en: "Send me an email" },
    whatsappMessage: {
      es: "Hola Dominick, vi tu sitio y necesito ayuda con...",
      en: "Hi Dominick, I saw your site and I need help with...",
    },
  },
};

/* ----------------------------- Sobre mí ----------------------------- */

export const about: AboutContent = {
  title: { es: "Sobre mí", en: "About me" },
  intro: {
    es: "Esta página existe para lo que no cabe en una tarjeta de proyecto: cómo pienso, qué aprendí a la mala, y por qué trabajo en tres capas que a primera vista parecen distintas.",
    en: "This page exists for what doesn't fit on a project card: how I think, what I learned the hard way, and why I work across three layers that look unrelated at first glance.",
  },
  stories: [
    {
      id: "accion-vs-paralisis",
      heading: {
        es: "De la parálisis a hacer las cosas",
        en: "From analysis paralysis to actually building",
      },
      body: {
        es: "Durante un tiempo quise resolver todo bien desde el primer intento, para no arrastrar deuda técnica después. El resultado no fue calidad — fue parálisis por análisis: pasaba más tiempo planeando que construyendo. Con la práctica entendí lo contrario: solo haciendo las cosas aprendes qué preparar mejor para lo que sigue. Hoy prefiero una primera versión imperfecta que enseñe algo real, sobre un plan perfecto que nunca se ejecuta.",
        en: "For a while I wanted to get everything right on the first try, so I wouldn't carry technical debt later. The result wasn't quality — it was analysis paralysis: I spent more time planning than building. With practice I learned the opposite: only by doing the work do you learn what to prepare better for what's next. Today I'd rather ship an imperfect first version that teaches me something real than polish a perfect plan that never ships.",
      },
    },
    {
      id: "cuidado-por-error",
      heading: {
        es: "Lo que aprendí rompiendo equipos",
        en: "What breaking equipment taught me",
      },
      body: {
        es: "Haciendo mantenimiento de más de 300 equipos, rompí más de un detalle que no debía tocar. No fue el mejor momento, pero fue el más formativo: me enseñó a revisar dos veces antes de actuar, a documentar cada paso, y a tratar cualquier sistema en producción — sea una computadora física o una base de datos — con el mismo respeto. Esa disciplina no vino de un curso, vino de un error real.",
        en: "Doing maintenance on 300+ machines, I broke more than one thing I wasn't supposed to touch. It wasn't my best moment, but it was the most formative one: it taught me to check twice before acting, to document every step, and to treat any system in production — whether it's a physical machine or a database — with the same respect. That discipline didn't come from a course, it came from a real mistake.",
      },
    },
    {
      id: "integridad-antes-que-velocidad",
      heading: {
        es: "Integridad antes que velocidad",
        en: "Integrity before speed",
      },
      body: {
        es: "Con los sistemas que he construido entendí que un buen diseño de base de datos hace que todo el sistema fluya casi solo. También entendí por qué las transacciones atómicas importan: una petición a medias no debería dejar datos que no existen — o se confirma todo, o no se confirma nada. Y que el async no es solo una palabra de moda: es lo que permite atender varias peticiones a la base de datos sin que una bloquee a las demás. Nada de esto se nota desde afuera cuando funciona bien — y esa es la idea.",
        en: "Building real systems taught me that a well-designed database makes the whole system flow almost on its own. It also taught me why atomic transactions matter: a half-finished request shouldn't leave behind data that shouldn't exist — either everything commits, or nothing does. And that async isn't just a buzzword — it's what lets you serve multiple database requests without one blocking the rest. None of this is visible from the outside when it works well. That's the point.",
      },
    },
    {
      id: "disenar-para-que-se-sienta-bien",
      heading: {
        es: "Diseñar para que se sienta bien, no solo para que se vea bien",
        en: "Designing for how it feels, not just how it looks",
      },
      body: {
        es: "No busco solo que algo se vea bonito — busco que usarlo se sienta bien, que cada paso tenga una intención detrás y no esté ahí por relleno. Ahí entra la accesibilidad: no como un checklist al final, sino como la diferencia entre que alguien con una dificultad pueda usar la herramienta que necesita, o quede fuera de ella. Si un detalle no aporta a esa experiencia, no se queda.",
        en: "I don't just want something to look good — I want using it to feel good, with every step carrying an actual intention instead of existing as filler. That's where accessibility comes in: not as a checklist at the end, but as the difference between someone with a disability being able to use the tool they need, or being left out of it. If a detail doesn't serve that experience, it doesn't stay.",
      },
    },
    {
      id: "por-que-tres-capas",
      heading: {
        es: "Por qué trabajo en tres capas distintas",
        en: "Why I work across three different layers",
      },
      body: {
        es: "Las redes existen, para mí, para que la información llegue sin demoras — a un compañero de trabajo o a cualquier persona que la necesite, en una red local o en internet. La automatización existe para sacar del camino los procesos tediosos y repetitivos, y sobre todo los procesos críticos donde un error humano se puede prevenir. Y la IA es la herramienta más poderosa que he usado — pero solo vale si está al servicio de las personas, no al revés. Web, redes e IA no son intereses separados: son la misma idea de utilidad, aplicada en capas distintas.",
        en: "To me, networks exist so information reaches people without delay — a coworker or anyone who needs it, on a local network or the internet. Automation exists to get tedious, repetitive processes out of the way, and especially the critical ones where a human error can be prevented. And AI is the most powerful tool I've used — but it's only worth it if it serves people, not the other way around. Web, networking, and AI aren't separate interests: they're the same idea of usefulness, applied across different layers.",
      },
    },
  ],
};

/* ----------------------------- Utilidades ----------------------------- */

/** true si el campo (ya resuelto a string) sigue siendo un placeholder [[TODO */
export const isPending = (value: string) => value.includes("[[TODO");

/** Proyectos de un rol, con el destacado primero. */
export function projectsByRole(role: RoleId): Project[] {
  return projects
    .filter((p) => p.role === role)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

/** Experiencia de un rol. */
export function experienceByRole(role: RoleId): Experience[] {
  return experience.filter((e) => e.role === role);
}
