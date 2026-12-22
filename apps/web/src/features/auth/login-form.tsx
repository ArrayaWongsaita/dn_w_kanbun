"use client";

import { login } from "@kanbun/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/shared/api/client";
import { useIsInteractive } from "@/shared/ui/use-is-interactive";

export function LoginForm() {
  const router = useRouter();
  const isInteractive = useIsInteractive();
  const logIn = useMutation({
    mutationFn: (password: string) => api(login, { body: { password } }),
    onSuccess: () => router.replace("/"),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    logIn.mutate(String(new FormData(event.currentTarget).get("password")));
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={logIn.isError}
          aria-describedby={logIn.isError ? "login-error" : undefined}
        />
        {logIn.isError && (
          <p id="login-error" role="alert" className="text-sm text-destructive">
            {logIn.error.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" disabled={!isInteractive || logIn.isPending}>
        {logIn.isPending ? "Logging in" : "Log in"}
      </Button>
    </form>
  );
}
