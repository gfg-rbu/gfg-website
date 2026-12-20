
"use client";

import { useEffect } from "react";
import SiteNav, {
  saveSiteTheme,
  useSiteTheme,
} from "@/components/site-nav/SiteNav";
import DomainsSection from "./DomainsSection";
import styles from "./Domains.module.css";

export default function DomainCatalogPage() {
  const lightMode = useSiteTheme();

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode]);

  return (
    <div
      className={`app ${styles.page} nb-domains-page ${
        lightMode ? "theme-light" : "theme-dark"
      }`}
    >
      <SiteNav
        lightMode={lightMode}
        onThemeToggle={() => saveSiteTheme(!lightMode)}
        active="domains"
      />

      <main>
        <DomainsSection />
      </main>
    </div>
  );
}
