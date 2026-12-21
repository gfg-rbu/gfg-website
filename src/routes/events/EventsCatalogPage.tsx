"use client";

import { useEffect } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import EventsSection from "./EventsSection";
import styles from "./EventsCatalog.module.css";

export default function EventsCatalogPage() {
  const lightMode = useSiteTheme();

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode]);

  return (
    <div className={`app events-page ${styles.page} ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="events" />
      <main>
        <EventsSection />
      </main>
      <footer className={styles.footer}>
        <span>GFG // COLLEGE CHAPTER</span>
        <span>EVENTS / CHAPTER CALENDAR</span>
        <span>© 2026 / CHAPTER ACTIVE</span>
      </footer>
    </div>
  );
}
