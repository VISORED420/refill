import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource/space-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "RE:FILL | Built to go again",
  description: "Reusable bottles and lunchboxes built for everyday life.",
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
