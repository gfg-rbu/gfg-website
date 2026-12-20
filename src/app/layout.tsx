import type { Metadata } from "next";
import "./globals.css";
import ScrollRevealObserver from "@/components/scroll-reveal/ScrollRevealObserver";
export const metadata: Metadata = { title: "GeeksforGeeks Campus Body RBU", description: "A community of builders." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" data-scroll-behavior="smooth"><body><ScrollRevealObserver />{children}</body></html>; }
