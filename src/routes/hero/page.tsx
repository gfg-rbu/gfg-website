"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/hero/Hero";
import FeedbackSection from "@/components/feedback/FeedbackSection";
import GlobalSiteNav from "@/components/site-nav/SiteNav";

function StartupIntro() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }
    const introTimer = window.setTimeout(() => setExiting(true), 2800);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExiting(true);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(introTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!visible) return null;
  return (
    <div
      className={`startup-intro ${exiting ? "is-exiting" : ""}`}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setVisible(false);
      }}
    >
      <div className="intro-frame" aria-hidden="true"><span>GFG / COMMUNITY</span><span>EST. 2025</span></div>
      <div className="intro-lockup" aria-hidden="true">
        <div className="intro-mark"><img src="/assets/gfg-logo.png" alt="" /></div>
        <div className="intro-copy"><h1>GeeksforGeeks</h1><p>Built by students at RBU.</p></div>
      </div>
      <button className="intro-skip" type="button" onClick={() => setExiting(true)} aria-label="Skip introduction">
        SKIP INTRO <span aria-hidden="true">&times;</span>
      </button>
    </div>
  );
}

export default function HeroPage({ children }: { children?: React.ReactNode }) {
  const [lightMode, setLightMode] = useState(false);
  useEffect(() => {
    localStorage.setItem("gfg-theme", "dark");
    document.documentElement.style.colorScheme = "dark";
  }, []);
  useEffect(() => {
    localStorage.setItem("gfg-theme", lightMode ? "light" : "dark");
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
  }, [lightMode]);

  return (
    <div className={`app home-scroll-enabled ${lightMode ? "theme-light" : "theme-dark"}`}>
      <StartupIntro />
      <GlobalSiteNav />
      <main>
        <Hero />
        {children}
        <FeedbackSection />
      </main>
    </div>
  );
}
