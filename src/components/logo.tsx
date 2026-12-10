export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M5 4v16M9.5 4v16M14 4v16M18.5 4v16" />
        <path d="M2.5 17 21 7" className="text-signal" stroke="currentColor" />
      </svg>
      AIVote
    </span>
  );
}
