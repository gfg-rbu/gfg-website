
"use client";

import Link from "next/link";
import { useEffect } from "react";
import SiteNav, {
  saveSiteTheme,
  useSiteTheme,
} from "@/components/site-nav/SiteNav";
import { domains } from "./data";
import styles from "./Domains.module.css";

export default function DomainCatalogPage({ embedded = false }: { embedded?: boolean }) {
  const lightMode = useSiteTheme();
  const ContentWrapper = embedded ? "div" : "main";

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    if (!embedded) window.scrollTo(0, 0);
  }, [embedded, lightMode]);

  return (
    <div
      className={embedded ? undefined : `app ${styles.page} ${
        lightMode ? "theme-light" : "theme-dark"
      }`}
    >
      {!embedded && <SiteNav
        lightMode={lightMode}
        onThemeToggle={() => saveSiteTheme(!lightMode)}
        active="domains"
      />}

      <ContentWrapper className={styles.catalog}>
        {!embedded && <div className={styles.topline}>
          <Link className="domain-back-link" href="/#home">
            ← Back home
          </Link>
        </div>}

        <section className={styles.leadershipSection} aria-labelledby="leadership-heading" data-reveal>
          <header className={styles.leadershipSectionHeader}>
            <div>
              <span className={styles.eyebrow}>THE GFG RBU TEAM</span>
              <h1 id="leadership-heading">CHAPTER <em>LEADERSHIP</em></h1>
            </div>
          </header>
          <div className={styles.leadershipGrid} aria-label="Explore leadership teams">
            {domains.slice(5).map((domain, index) => (
              <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug} data-reveal data-reveal-delay={String(index * 65)}>
                <span className={styles.cardTitle}>{domain.name}</span>
                <span className={styles.cardRule} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.domainSection} aria-labelledby="domains-heading" data-reveal>
          <header className={styles.heading}>
            <h2 id="domains-heading">DOMAINS</h2>
          </header>
          <div className={styles.domainGrid} aria-label="Explore our domains">
            {domains.slice(0, 5).map((domain, index) => (
              <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug} data-reveal data-reveal-delay={String(index * 65)}>
                <span className={styles.cardTitle}>{domain.name}</span>
                <span className={styles.cardRule} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

      </ContentWrapper>
    </div>
  );
}
