const variants = {
  ink: "bg-[#13181b] text-white hover:bg-[#30383d] dark:bg-white dark:text-[#13181b] dark:hover:bg-[#dcdedf]",
  paper: "bg-white text-[#13181b] hover:bg-[#e9eaeb] dark:bg-[#1b2125] dark:text-white dark:hover:bg-[#2a3137]",
  soft: "bg-[#13181b]/[0.07] text-[#13181b] hover:bg-[#13181b]/[0.12] dark:bg-white/[0.1] dark:text-white dark:hover:bg-white/[0.17]",
  quiet: "text-[#13181b]/70 hover:bg-[#13181b]/[0.07] hover:text-[#13181b] dark:text-white/70 dark:hover:bg-white/[0.1] dark:hover:text-white",
};

const sizes = {
  sm: "h-8 gap-1.5 rounded-full px-3.5 text-[12.5px]",
  md: "h-10 gap-2 rounded-full px-[18px] text-[13.5px]",
};

export type ButtonProps = React.ComponentProps<"button"> & {
  /** "soft" is the everyday button, "ink" the one main action, "quiet" for things like Cancel. "paper" is white, for gray backgrounds. */
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** How far it sinks when pressed. 0 doesn't move. */
  weight?: number;
};

/** A button that sinks a little under your finger, like a key. */
export function Button({ variant = "soft", size = "md", weight = 1, type = "button", className = "", style, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      style={{ "--weight": weight, ...style } as React.CSSProperties}
      className={`inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium outline-offset-2 transition duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-current/40 enabled:active:[transform:translateY(calc(var(--weight)*1px))_scale(calc(1-var(--weight)*0.03))] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:[transform:none]! [&_svg]:size-4 [&_svg]:shrink-0 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
