import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-xs">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Kanbun</h1>
        <LoginForm />
      </div>
    </main>
  );
}
