export function ButtonLabel({
  idle,
  active,
  pending,
}: {
  idle: string;
  active: string;
  pending: boolean;
}) {
  return (
    <span className="inline-grid">
      <span
        aria-hidden={pending}
        className={`col-start-1 row-start-1 ${pending ? "invisible" : ""}`}
      >
        {idle}
      </span>
      <span
        aria-hidden={!pending}
        className={`col-start-1 row-start-1 ${pending ? "" : "invisible"}`}
      >
        {active}
      </span>
    </span>
  );
}
