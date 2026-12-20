import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import "../styles/neo-brutalism.css";
import "../styles/nb-motion.css";
import CustomCursor from "./CustomCursor";
import ScrollProgress from "./ScrollProgress";
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-nb-display", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-nb-body", display: "swap" });
export const metadata: Metadata = { title: "GeeksforGeeks Campus Body RBU", description: "A community of builders." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" data-scroll-behavior="smooth" className={`nb ${bricolage.variable} ${figtree.variable}`}><body>{children}<ScrollProgress /><CustomCursor /></body></html>; }
