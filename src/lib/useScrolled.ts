import { useEffect, useState } from "react";

/** true en cuanto la página se desplazó más de `min` píxeles. */
export function useScrolled(min = 80): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const medir = () => setScrolled(window.scrollY > min);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => window.removeEventListener("scroll", medir);
  }, [min]);

  return scrolled;
}
