import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <section className="flex max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <LoginForm />
    </section>
  );
}
