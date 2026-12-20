
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const THEME_CHANGE_EVENT = "gfg-theme-change";

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

function getThemeSnapshot() {
  return false;
}

function getServerThemeSnapshot() {
  return false;
}

export function useSiteTheme() {
  return useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
}

export function saveSiteTheme(lightMode: boolean) {
  localStorage.setItem("gfg-theme", "dark");
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export default function SiteNav({ active }: {
  lightMode?: boolean;
  onThemeToggle?: () => void;
  active?: "events" | "mentors" | "domains";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [sectionActive, setSectionActive] = useState("home");

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    const closeOnDesktop = () => {
      if (window.innerWidth > 1180) setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const sections = ["home", "events", "domains"].map((id) => document.getElementById(id)).filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setSectionActive(visible.target.id);
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.15, 0.4] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header className={`nav event-site-nav ${menuOpen ? "is-menu-open" : ""}`}>
      <Link
        className="brand"
        href="/#home"
        aria-label="GeeksforGeeks Campus Body home"
      >
        <Image
          className="brand-logo"
          src="/assets/gfg-logo.png"
          alt=""
          width={42}
          height={29}
          priority
        />
      </Link>

      <button
        className="mobile-menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-controls="event-site-navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id="event-site-navigation" aria-label="Main navigation">
        <Link
          className={`home-nav-link ${pathname === "/" && sectionActive === "home" ? "active" : ""}`}
          href="/#home"
          onClick={() => setMenuOpen(false)}
        >
          HOME
        </Link>

        <Link
          className={`home-nav-link ${pathname === "/" ? sectionActive === "events" ? "active" : "" : active === "events" ? "active" : ""}`}
          href="/#events"
          onClick={() => setMenuOpen(false)}
        >
          EVENTS
        </Link>

        <Link
          className={`home-nav-link ${active === "mentors" ? "active" : ""}`}
          href="/mentors"
          onClick={() => setMenuOpen(false)}
        >
          MENTORS
        </Link>

        <Link
          className={`home-nav-link home-domain-link ${pathname === "/" ? sectionActive === "domains" ? "active" : "" : active === "domains" ? "active" : ""}`}
          href="/#domains"
          onClick={() => setMenuOpen(false)}
        >
          DOMAINS
        </Link>
      </nav>

    </header>
  );
}
