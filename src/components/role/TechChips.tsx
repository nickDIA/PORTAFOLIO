import { isPending } from "../../data/content";

interface Props {
  tech: string[];
  label?: string;
}

/** Tecnologías del proyecto, en una sola línea de lectura. */
export default function TechChips({ tech, label = "Stack" }: Props) {
  const items = tech.filter((t) => !isPending(t));
  if (items.length === 0) return null;

  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-5 gap-y-1 text-text-muted">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}
