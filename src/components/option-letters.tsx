export { LETTERS } from "@/lib/vote-shortcuts";

export function OptionsSkeleton({
  count,
  rowClassName = "h-14.5",
}: {
  count: number;
  rowClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders with no identity
          key={i}
          className={`${rowClassName} rounded-control border border-border motion-safe:animate-pulse`}
        />
      ))}
    </div>
  );
}
