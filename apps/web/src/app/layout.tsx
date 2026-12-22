import type { Metadata } from "next";
import { Anuphan } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/shared/api/query-provider";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["latin", "thai"], variable: "--font-anuphan" });

export const metadata: Metadata = {
  title: "Kanbun",
  description: "A personal Kanban board",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={anuphan.variable}>
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster theme="light" position="bottom-center" />
      </body>
    </html>
  );
}
