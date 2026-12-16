/**
 * The small chip list under a game or news title.
 *
 * Four places draw it: the game hero, the games slide, the news slide and the news card. The list
 * element and its items are the same everywhere, so they are written once here; a caller adds its
 * own class when the chips need a variant, and a label when the list needs one for a screen reader.
 */
export default function BadgeList({
  items,
  className,
  label,
}: {
  items: string[];
  className?: string;
  label?: string;
}) {
  return (
    <ul className={className ? `gp-badges ${className}` : "gp-badges"} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
