import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BugBoard App v2",
  description: "Professional project and ticket management foundation app"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
