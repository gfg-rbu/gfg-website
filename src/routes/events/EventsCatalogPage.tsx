"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import type { EventDetail } from "@/routes/event/data";
import styles from "./EventsCatalog.module.css";

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

export default function EventsCatalogPage({ embedded = false }: { embedded?: boolean }) {
  const lightMode = useSiteTheme();
  const ContentWrapper = embedded ? "div" : "main";
  const [events, setEvents] = useState<EventDetail[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const requestInFlight = useRef(false);
  const initialLoadStarted = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (requestInFlight.current || !hasMore) return;
    requestInFlight.current = true;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/api/events?limit=2&offset=${offset}`);
      if (!response.ok) throw new Error("Unable to load events.");
      const page: { items: EventDetail[]; nextOffset: number; hasMore: boolean } = await response.json();
      setEvents((current) => {
        const existing = new Set(current.map((event) => event.slug));
        const additions = page.items.filter((event) => {
          if (existing.has(event.slug)) return false;
          existing.add(event.slug);
          return true;
        });
        return [...current, ...additions];
      });
      setOffset(page.nextOffset);
      setHasMore(page.hasMore);
    } catch {
      setError(true);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, [hasMore, offset]);

  useEffect(() => {
    if (initialLoadStarted.current) return;
    initialLoadStarted.current = true;
    void loadMore();
  }, [loadMore]);

  useEffect(() => {
    if (!hasMore || loading || error || !sentinel.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadMore();
    }, { rootMargin: "240px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [error, hasMore, loadMore, loading, events.length]);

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

          <header className={styles.sectionTitle} data-reveal>
            <h1 className={styles.sectionHeading}>
              CHAPTER{" "}
              <i>EVENTS</i>
            </h1>
          </header>

          <div className={styles.grid}>
            {events.map((event, eventIndex) => (
              <Link className={styles.card} key={event.slug} href={`/events/${event.slug}`} data-reveal data-reveal-delay={String((eventIndex % 6) * 65)}>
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
          {loading && <p className={styles.loadStatus} role="status">LOADING EVENTS…</p>}
          {error && <p className={styles.loadStatus} role="alert">Could not load more events. <button type="button" onClick={() => void loadMore()}>Retry</button></p>}
          {!loading && !error && hasMore && <button className={styles.loadMore} type="button" onClick={() => void loadMore()}>LOAD MORE EVENTS</button>}
          <div ref={sentinel} aria-hidden="true" />
          {!loading && events.length === 0 && !error && <p className={styles.loadStatus}>NO EVENTS AVAILABLE.</p>}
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
