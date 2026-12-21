"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Hero from "@/components/hero/Hero";
import HomeMoments from "@/components/home-scroll/HomeMoments";
import FeedbackSection from "@/components/feedback/FeedbackSection";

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
      <div className="intro-frame" aria-hidden="true"><span>GFG / COMMUNITY</span></div>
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

function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    const closeOnDesktop = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, []);
  useEffect(() => {
    const sections = ["home", "events", "mentors", "domains"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver((entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio);
      if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className={`nav ${menuOpen ? "is-menu-open" : ""}`}>
      <Link className="brand" href="/#home" onClick={() => setMenuOpen(false)}>
        <img className="brand-logo" src="/assets/gfg-logo.png" alt="" />
      </Link>
      <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <nav id="site-navigation" aria-label="Main navigation">
        <Link className={`home-nav-link ${activeSection === "home" ? "active" : ""}`} aria-current={activeSection === "home" ? "location" : undefined} href="/#home" onClick={() => setMenuOpen(false)}>HOME</Link>
        <Link className={`home-nav-link ${activeSection === "events" ? "active" : ""}`} aria-current={activeSection === "events" ? "location" : undefined} href="/#events" onClick={() => setMenuOpen(false)}>EVENTS</Link>
        <Link className={`home-nav-link ${activeSection === "mentors" ? "active" : ""}`} aria-current={activeSection === "mentors" ? "location" : undefined} href="/#mentors" onClick={() => setMenuOpen(false)}>MENTORS</Link>
        <Link className={`home-nav-link home-domain-link ${activeSection === "domains" ? "active" : ""}`} aria-current={activeSection === "domains" ? "location" : undefined} href="/#domains" onClick={() => setMenuOpen(false)}>DOMAINS</Link>
      </nav>
    </header>
  );
}

export default function HeroPage({ children }: { children?: ReactNode }) {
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
    <div className={`app ${lightMode ? "theme-light" : "theme-dark"}`}>
      <StartupIntro />
      <SiteNav />
      <main>
        <Hero />
        <HomeMoments />
        {children}
        <FeedbackSection />
      </main>
    </div>
  );
}
