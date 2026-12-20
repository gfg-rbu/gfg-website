
"use client";

import Link from "next/link";
import { useEffect } from "react";
import SiteNav, {
  saveSiteTheme,
  useSiteTheme,
} from "@/components/site-nav/SiteNav";
import { domains } from "./data";
import styles from "./Domains.module.css";

export default function DomainCatalogPage() {
  const lightMode = useSiteTheme();

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode]);

  return (
    <div
      className={`app ${styles.page} ${
        lightMode ? "theme-light" : "theme-dark"
      }`}
    >
      <SiteNav
        lightMode={lightMode}
        onThemeToggle={() => saveSiteTheme(!lightMode)}
        active="domains"
      />

      <main className={styles.catalog}>
        <div className={styles.topline}>
          <Link className="domain-back-link" href="/#home">
            ← Back home
          </Link>
        </div>

        <section className={styles.leadershipSection} aria-labelledby="leadership-heading">
          <header className={styles.leadershipSectionHeader}>
            <div>
              <span className={styles.eyebrow}>THE GFG RBU TEAM</span>
              <h1 id="leadership-heading">CHAPTER <em>LEADERSHIP.</em></h1>
            </div>
          </header>
          <div className={styles.leadershipGrid} aria-label="Explore leadership teams">
            {domains.slice(5).map((domain, index) => (
              <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug}>
                <span className={styles.cardTitle}>{domain.name}</span>
                <span className={styles.cardRule} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.domainSection} aria-labelledby="domains-heading">
          <header className={styles.heading}>
            <h2 id="domains-heading">OUR <em>DOMAINS</em></h2>
            <p>From software and design to media, outreach and events, these are the teams behind GFG RBU.</p>
          </header>
          <div className={styles.domainGrid} aria-label="Explore our domains">
            {domains.slice(0, 5).map((domain, index) => (
              <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug}>
                <span className={styles.cardTitle}>{domain.name}</span>
                <span className={styles.cardRule} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
