"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Hero from "@/components/hero/Hero";

const SECTION_IDS = ["home", "events", "mentors", "domains"] as const;
type SectionId = (typeof SECTION_IDS)[number];

const HomeMoments = dynamic(() => import("@/components/home-scroll/HomeMoments"));
const FeedbackSection = dynamic(() => import("@/components/feedback/FeedbackSection"));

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
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const headerRef = useRef<HTMLElement>(null);
  const navLockRef = useRef<{ target: SectionId; targetY: number } | null>(null);
  const activeRef = useRef<SectionId>("home");

  const setActiveIfChanged = useCallback((next: SectionId) => {
    if (activeRef.current === next) return;
    activeRef.current = next;
    setActiveSection(next);
  }, []);

  const getNavOffset = useCallback(() => {
    const header = headerRef.current;
    if (!header) return 96;
    const rect = header.getBoundingClientRect();
    return Math.ceil(rect.bottom > 0 ? rect.bottom : rect.height);
  }, []);

  const computeTargetY = useCallback(
    (section: SectionId): number => {
      if (section === "home") return 0;
      const el = document.getElementById(section);
      if (!el) return 0;
      const navOffset = getNavOffset();
      return Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset + 2);
    },
    [getNavOffset],
  );

  const scrollToSection = useCallback(
    (section: SectionId, updateHistory = true) => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const targetY = computeTargetY(section);

      navLockRef.current = reducedMotion ? null : { target: section, targetY };
      setActiveIfChanged(section);
      setMenuOpen(false);

      if (updateHistory) {
        const nextHash = `#${section}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, "", nextHash);
        }
      }

      window.scrollTo({
        top: targetY,
        left: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [computeTargetY, setActiveIfChanged],
  );

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, []);

  useEffect(() => {
    let frame = 0;

    const releaseLockOnManualInput = () => {
      navLockRef.current = null;
    };

    const updateActiveSection = () => {
      frame = 0;
      const lock = navLockRef.current;
      if (lock) {
        if (Math.abs(window.scrollY - lock.targetY) <= 6) {
          navLockRef.current = null;
          setActiveIfChanged(lock.target);
        }
        return;
      }

      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY <= 8) {
        setActiveIfChanged("home");
        return;
      }

      if (docHeight > viewportH && scrollY + viewportH >= docHeight - 4) {
        setActiveIfChanged("domains");
        return;
      }

      const navOffset = getNavOffset();
      const probeY = navOffset + Math.min(120, Math.max(48, viewportH * 0.16));
      let current: SectionId = "home";

      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= probeY) {
          current = id;
        }
      }

      setActiveIfChanged(current);
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(updateActiveSection);
    };

    const onScrollEnd = () => {
      navLockRef.current = null;
      scheduleUpdate();
    };

    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "") as SectionId;
      if (SECTION_IDS.includes(hash)) {
        scrollToSection(hash, false);
      } else {
        scheduleUpdate();
      }
    };

    // Handle direct page load with a section hash
    const initialHash = window.location.hash.replace(/^#/, "") as SectionId;
    if (SECTION_IDS.includes(initialHash) && initialHash !== "home") {
      requestAnimationFrame(() => scrollToSection(initialHash, false));
    } else {
      scheduleUpdate();
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("wheel", releaseLockOnManualInput, { passive: true });
    window.addEventListener("touchmove", releaseLockOnManualInput, { passive: true });
    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleUpdate);
    resizeObserver?.observe(document.documentElement);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("wheel", releaseLockOnManualInput);
      window.removeEventListener("touchmove", releaseLockOnManualInput);
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [getNavOffset, scrollToSection, setActiveIfChanged]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    section: SectionId,
  ) => {
    event.preventDefault();
    scrollToSection(section, true);
  };

  return (
    <header ref={headerRef} className={`nav ${menuOpen ? "is-menu-open" : ""}`}>
      <Link className="brand" href="/#home" onClick={(e) => handleNavClick(e, "home")}>
        <img className="brand-logo" src="/assets/gfg-logo.png" alt="" />
      </Link>
      <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <nav id="site-navigation" aria-label="Main navigation">
        <Link className={`home-nav-link ${activeSection === "home" ? "active" : ""}`} aria-current={activeSection === "home" ? "location" : undefined} href="/#home" onClick={(e) => handleNavClick(e, "home")}>HOME</Link>
        <Link className={`home-nav-link ${activeSection === "events" ? "active" : ""}`} aria-current={activeSection === "events" ? "location" : undefined} href="/#events" onClick={(e) => handleNavClick(e, "events")}>EVENTS</Link>
        <Link className={`home-nav-link ${activeSection === "mentors" ? "active" : ""}`} aria-current={activeSection === "mentors" ? "location" : undefined} href="/#mentors" onClick={(e) => handleNavClick(e, "mentors")}>MENTORS</Link>
        <Link className={`home-nav-link home-domain-link ${activeSection === "domains" ? "active" : ""}`} aria-current={activeSection === "domains" ? "location" : undefined} href="/#domains" onClick={(e) => handleNavClick(e, "domains")}>DOMAINS</Link>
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
