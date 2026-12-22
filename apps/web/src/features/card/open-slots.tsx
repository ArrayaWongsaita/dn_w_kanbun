const visibleSlots = 4;

/** The room left under a column's limit, drawn as empty places in a card rack. */
export function OpenSlots({ count }: { count: number }) {
  return Array.from({ length: Math.min(Math.max(count, 0), visibleSlots) }, (_, slot) => (
    <li
      key={slot}
      aria-hidden
      className="h-14 rounded-sm border border-dashed border-muted-foreground/40"
    />
  ));
}
