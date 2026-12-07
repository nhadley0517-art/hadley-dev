/** A phone, drawn just enough to read as one: bezel, island, status bar, home indicator. */
export function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-[580px] w-[284px] shrink-0 rounded-[52px] bg-[#13181b] p-[7px]">
      {/* Side buttons */}
      <span className="absolute -left-[2px] top-[118px] h-7 w-[3px] rounded-l-full bg-[#13181b]" />
      <span className="absolute -left-[2px] top-[164px] h-12 w-[3px] rounded-l-full bg-[#13181b]" />
      <span className="absolute -right-[2px] top-[150px] h-16 w-[3px] rounded-r-full bg-[#13181b]" />

      <div className="relative h-full overflow-hidden rounded-[45px] bg-white text-[#13181b]">
        <StatusBar />
        <span className="absolute left-1/2 top-[10px] z-20 h-[26px] w-[84px] -translate-x-1/2 rounded-full bg-[#13181b]" />
        {children}
        <span className="absolute bottom-[7px] left-1/2 z-20 h-[4px] w-[104px] -translate-x-1/2 rounded-full bg-[#13181b]" />
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-10 flex h-[46px] items-center justify-between px-[26px] pt-1 text-[13px] font-semibold tracking-[-0.01em]">
      <span>9:41</span>
      <span className="flex items-center gap-[5px]">
        <svg viewBox="0 0 17 11" className="h-[10px]" fill="currentColor" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg viewBox="0 0 15 11" className="h-[10px]" fill="currentColor" aria-hidden>
          <path d="M7.5 2.2c2.1 0 4 .8 5.4 2.1l1.1-1.1A9.2 9.2 0 0 0 7.5.6 9.2 9.2 0 0 0 1 3.2l1.1 1.1A7.6 7.6 0 0 1 7.5 2.2Zm0 3.2c1.2 0 2.3.4 3.1 1.2l1.1-1.1a6 6 0 0 0-8.4 0l1.1 1.1c.8-.8 1.9-1.2 3.1-1.2Zm0 3.2c-.4 0-.8.2-1.1.4L7.5 10l1.1-1.1c-.3-.2-.7-.4-1.1-.4Z" />
        </svg>
        <span className="relative flex h-[11px] w-[22px] items-center rounded-[3.5px] border border-current/35 p-[1.5px]">
          <span className="h-full w-[70%] rounded-[1.5px] bg-current" />
          <span className="absolute -right-[3px] h-[4px] w-[1.5px] rounded-r-full bg-current/40" />
        </span>
      </span>
    </div>
  );
}
