import Link from "next/link";
import type { ReactNode } from "react";

type AccountPageProps = { children: ReactNode; otherPage: "/login" | "/register"; otherLabel: string };

export function AccountPage({ children, otherPage, otherLabel }: AccountPageProps) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-xs">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Kanbun</h1>
        {children}
        <p className="mt-6 text-sm">
          <Link href={otherPage} className="underline underline-offset-4">
            {otherLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
