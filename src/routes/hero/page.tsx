"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/hero/Hero";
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
      <div className="intro-frame" aria-hidden="true"><span>GFG / COMMUNITY</span><span>EST. 2025</span></div>
      <div className="intro-lockup" aria-hidden="true">
        <div className="intro-mark"><img src="/assets/gfg-logo.png" alt="" /></div>
        <div className="intro-copy"><h1>GeeksforGeeks</h1><p>A community of builders.</p></div>
      </div>
      <button className="intro-skip" type="button" onClick={() => setExiting(true)} aria-label="Skip introduction">
        SKIP INTRO <span aria-hidden="true">&times;</span>
      </button>
    </div>
  );
}

function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);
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

  return (
    <header className={`nav ${menuOpen ? "is-menu-open" : ""}`}>
      <button className="brand" type="button" onClick={() => { setMenuOpen(false); window.location.assign("/#home"); }}>
        <img className="brand-logo" src="/assets/gfg-logo.png" alt="" />
      </button>
      <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <nav id="site-navigation" aria-label="Main navigation">
        <a style={{ fontSize: "15px" }} className="home-nav-link" href="/#home" onClick={() => setMenuOpen(false)}>HOME</a>
        <a style={{ fontSize: "15px" }} className="home-nav-link" href="/events" onClick={() => setMenuOpen(false)}>EVENTS</a>
        <a style={{ fontSize: "15px" }} className="home-nav-link" href="/mentors" onClick={() => setMenuOpen(false)}>MENTORS</a>
        <a style={{ fontSize: "15px" }} className="home-nav-link" href="/#builds" onClick={() => setMenuOpen(false)}>BUILDS</a>
        <a style={{ fontSize: "15px" }} className="home-nav-link" href="/#people" onClick={() => setMenuOpen(false)}>PEOPLE</a>
        <a className="home-nav-link home-domain-link" href="/#domains" onClick={() => setMenuOpen(false)}>DOMAINS</a>
        <a className="home-nav-link home-domain-link" href="/domains" onClick={() => setMenuOpen(false)}>DOMAINS</a>
      </nav>
    </header>
  );
}

export default function HeroPage() {
  const [lightMode, setLightMode] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("gfg-theme");
    setLightMode(saved ? saved === "light" : window.matchMedia("(prefers-color-scheme: light)").matches);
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
        <FeedbackSection />
      </main>
    </div>
  );
}
