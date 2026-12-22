import { isPending, landing, profile } from "../data/content";
import type { Locale } from "../i18n/locale";

/** CTA principal: WhatsApp con mensaje listo; sin número, cae a email. */
export function mainCta(locale: Locale) {
  const { whatsapp, email } = profile.contact;
  if (isPending(whatsapp)) {
    return {
      href: `mailto:${email}`,
      label: landing.cta.emailLabel[locale],
      external: false,
    };
  }
  return {
    href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(
      landing.cta.whatsappMessage[locale],
    )}`,
    label: landing.cta.whatsappLabel[locale],
    external: true,
  };
}
