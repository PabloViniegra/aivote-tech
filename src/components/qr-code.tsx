import { encode } from "uqr";

export function QrCode({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const { data, size } = encode(value, { ecc: "M", border: 2 });

  const path = data
    .flatMap((row, y) =>
      row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")),
    )
    .join("");

  // Scanners expect dark modules on a light field, so the code stays ink-on-paper in dark mode too.
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={`rounded-control bg-white [shape-rendering:crispEdges] ${className ?? ""}`}
    >
      <path d={path} fill="#171717" />
    </svg>
  );
}
