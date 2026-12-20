"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import { eventDetails } from "@/routes/event/data";
import styles from "./EventsCatalog.module.css";

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

export default function EventsCatalogPage({ embedded = false }: { embedded?: boolean }) {
  const lightMode = useSiteTheme();
  const ContentWrapper = embedded ? "div" : "main";

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    if (!embedded) window.scrollTo(0, 0);
  }, [embedded, lightMode]);

  return (
    <div className={embedded ? undefined : `app events-page ${styles.page} ${lightMode ? "theme-light" : "theme-dark"}`}>
      {!embedded && <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="events" />}
      <ContentWrapper>
        <section className={styles.catalog} aria-label="Chapter events">
          {!embedded && <Link className="domain-back-link" href="/#home"><span aria-hidden="true">←</span> Back home</Link>}

          <header className={styles.sectionTitle}>
            <h1 className={styles.sectionHeading}>
              CHAPTER{" "}
              <i>EVENTS</i>
            </h1>
          </header>

          <div className={styles.grid}>
            {eventDetails.map((event) => (
              <Link className={styles.card} key={event.slug} href={`/events/${event.slug}`}>
                <div className={`${styles.image} ${event.slug === "hackathon-calendar" ? styles.calendarImage : ""} ${event.slug === "recent-events" ? styles.recentImage : ""} ${event.slug === "upcoming-events" ? styles.upcomingImage : ""}`}>
                  <Image src={event.cardImage ?? event.image} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
                </div>
                <div className={styles.content}>
                  <h2 className={styles.cardTitle}>{event.title}</h2>
                  <span className={styles.cardAction}>VIEW DETAILS <ArrowIcon /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </ContentWrapper>
      {!embedded && <footer className={styles.footer}>
        <span>GFG // COLLEGE CHAPTER</span>
        <span>EVENTS / CHAPTER CALENDAR</span>
        <span>© 2025 / CHAPTER ACTIVE</span>
      </footer>}
    </div>
  );
}
