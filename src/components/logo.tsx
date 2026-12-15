const BARS = [
  { x: 10, top: 12 },
  { x: 14, top: 8.5 },
  { x: 18, top: 7.5 },
  { x: 22, top: 10.5 },
] as const;

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo flex items-center gap-2.5 text-[1.0625rem] font-bold tracking-[-0.02em] [font-stretch:115%]">
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="size-7 shrink-0"
        fill="none"
        strokeLinecap="round"
      >
        <rect width="32" height="32" rx="8" fill="var(--foreground)" />
        <g stroke="var(--background)" strokeWidth="2.5">
          {BARS.map((bar) => (
            <line
              key={bar.x}
              className="logo-bar"
              x1={bar.x}
              x2={bar.x}
              y1={bar.top}
              y2={24}
            />
          ))}
        </g>
        <line
          className="logo-strike"
          x1="6.5"
          y1="20.5"
          x2="25.5"
          y2="12"
          stroke="var(--signal)"
          strokeWidth="2.75"
          pathLength={1}
          strokeDasharray="1"
        />
      </svg>
      <span translate="no" className={compact ? "max-sm:sr-only" : undefined}>
        AIVote
      </span>
    </span>
  );
}
