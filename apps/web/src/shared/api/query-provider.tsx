"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ApiError } from "./client";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: mayRecover, staleTime: 10_000 } },
  });
}

function mayRecover(failureCount: number, error: Error): boolean {
  const refused = error instanceof ApiError && error.status < 500;
  return !refused && failureCount < 2;
}
