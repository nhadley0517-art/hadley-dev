export type SkeletonRow = { id: string; title: string; meta?: string; initials?: string };

type SkeletonListProps = React.ComponentProps<"div"> & {
  /** The rows, once they've arrived. Leave undefined while loading. */
  items?: SkeletonRow[];
  /** How many placeholders to show while loading. */
  rows?: number;
};

/** Title and meta lengths, varied so the placeholders don't look stamped. */
const bones = [
  ["w-3/5", "w-1/4"],
  ["w-2/5", "w-1/3"],
  ["w-2/3", "w-1/5"],
  ["w-1/2", "w-2/5"],
];

/** Placeholders shaped like the real rows, so nothing moves when the content lands on them. */
export function SkeletonList({ items, rows = 4, className = "", ...props }: SkeletonListProps) {
  const list: (SkeletonRow | undefined)[] = items ?? Array.from({ length: rows });

  return (
    <div className={`w-[360px] max-w-full text-[#13181b] dark:text-white ${className}`} aria-busy={!items} {...props}>
      <p className="sr-only" role="status">
        {items ? `${items.length} loaded` : "Loading"}
      </p>
      <ul>
        {list.map((item, i) => {
          const [title, meta] = bones[i % bones.length];
          return (
            // Keyed by place, so each row's content lands on its own placeholder.
            <li key={i} className="relative h-14">
              <div className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${item ? "opacity-0" : ""}`} style={{ transitionDelay: item && `${i * 50}ms` }} aria-hidden>
                <div className={`flex h-full items-center gap-3 ${item ? "" : "animate-pulse motion-reduce:animate-none"}`} style={{ animationDelay: `${i * 150}ms` }}>
                  <span className="size-9 shrink-0 rounded-full bg-current/10" />
                  <span className="flex flex-1 flex-col gap-2.5">
                    <span className={`h-2.5 rounded-full bg-current/10 ${title}`} />
                    <span className={`h-2 rounded-full bg-current/10 ${meta}`} />
                  </span>
                </div>
              </div>
              {item && (
                <div className="relative flex h-full items-center gap-3 transition duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none" style={{ transitionDelay: `${i * 50}ms` }}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-current/10 text-[12px] font-medium" aria-hidden>
                    {item.initials ?? item.title[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">{item.title}</span>
                    {item.meta && <span className="block truncate text-[12.5px] opacity-50">{item.meta}</span>}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
