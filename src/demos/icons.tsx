/* Demo icons — 16px grid, 1.4 stroke, round caps. Filled variants for active states. */
const I = ({ d, filled = false }: { d: string; filled?: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    className="size-4"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={1.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={d} />
  </svg>
);

const d = {
  home: "M2.5 7 8 2.5 13.5 7v6a.5.5 0 0 1-.5.5H10v-4H6v4H3a.5.5 0 0 1-.5-.5z",
  search: "M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10.5 10.5l3 3",
  inbox: "M2.5 9h3l1 2h3l1-2h3M2.5 9l1.5-5.5h8L13.5 9v4h-11z",
  chart: "M2.5 13.5h11M4.5 11V8M8 11V4.5M11.5 11V6.5",
  folder: "M2.5 4.5a1 1 0 0 1 1-1h3l1.5 1.5h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z",
  users:
    "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.5-2.5 2.2-4 4.5-4s4 1.5 4.5 4M11 7.5a2 2 0 1 0 0-4M12.5 13.5c-.2-1.6-.9-2.8-2-3.5",
  gear: "M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4",
  user: "M8 7.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 14.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5",
  heart: "M8 13.5S2 10 2 5.8A3 3 0 0 1 8 4.5a3 3 0 0 1 6 1.3C14 10 8 13.5 8 13.5Z",
  bell: "M4 6.5a4 4 0 0 1 8 0c0 3 1.25 4.5 1.75 5H2.25C2.75 11 4 9.5 4 6.5ZM6.5 13.5a1.5 1.5 0 0 0 3 0",
  issues: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  projects: "M8 2 13.5 5v6L8 14 2.5 11V5zM2.5 5 8 8l5.5-3M8 8v6",
  pen: "M10.5 2.5l3 3L6 13H3v-3zM9 4l3 3",
  doc: "M4 1.75h5.5L12.5 4.75v9.5H4zM9.25 1.75v3.25h3.25M6 8.5h4M6 11h3",
};

export const icons = Object.fromEntries(Object.entries(d).map(([k, path]) => [k, <I key={k} d={path} />])) as Record<
  keyof typeof d,
  React.ReactElement
>;

export const filledIcons = Object.fromEntries(
  Object.entries(d).map(([k, path]) => [k, <I key={k} d={path} filled />]),
) as Record<keyof typeof d, React.ReactElement>;
