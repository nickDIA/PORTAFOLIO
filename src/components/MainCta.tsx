import { mainCta } from "../lib/contact";
import { useLocale } from "../i18n/locale";

export default function MainCta() {
  const cta = mainCta(useLocale());
  return (
    <a
      href={cta.href}
      {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="btn-main"
    >
      {cta.label}
    </a>
  );
}
