export function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-control border border-alert/40 px-4 py-3 text-sm text-alert"
    >
      {message}
    </p>
  );
}
