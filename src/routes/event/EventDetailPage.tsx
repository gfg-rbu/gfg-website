"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import type { EventDetail } from "./data";

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

export default function EventDetailPage({ event, index }: { event: EventDetail; index: number }) {
  const [registered, setRegistered] = useState(false);
  const lightMode = useSiteTheme();
  const simplifyHeader = event.slug === "upcoming-events" || event.slug === "recent-events";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [event.slug]);

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
  }, [lightMode]);

  const metadata = [
    ["REGISTRATION", event.registration],
    ["STATUS", event.status],
  ];

  return (
    <div className={`app event-detail-page ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="events" />
      <main>
        <article className="event-detail">
          <Link className="domain-back-link" href="/events"><span aria-hidden="true">←</span> Back to events</Link>
          <header data-reveal className={`event-detail-header ${event.slug === "upcoming-events" ? "upcoming-event-header" : event.slug === "recent-events" ? "recent-event-header" : ""}`}>
            {!simplifyHeader && <span>EVENT / {String(index + 1).padStart(2, "0")} / {event.type}</span>}
            <h1>{event.title.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
            {!simplifyHeader && <p>{event.meta}</p>}
          </header>
          <section className="event-info-strip" data-reveal aria-label="Event information">
            {metadata.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
          </section>
          {event.recentEvents && event.recentEvents.length > 0 && (
            <section className="event-recent-list" data-reveal aria-label="Recently happening events">
              <span>RECENTLY HAPPENING</span>
              <div className="event-recent-grid">
                {event.recentEvents.map((item, itemIndex) => (
                  <article className="event-recent-card" key={`${item.name}-${item.date}`} data-reveal data-reveal-delay={String(itemIndex * 65)}>
                    <div className="event-recent-meta">
                      <span>RECENT EVENT</span>
                      <time>DATE: {item.date}</time>
                    </div>
                    <h2>{item.name}</h2>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
          <section className="event-gallery" data-reveal aria-label={`${event.title.replace(/\n/g, " ")} images`}>
            {[0, 1, 2].map((imageIndex) => <figure key={imageIndex}><Image src={event.image} alt={`${event.title.replace(/\n/g, " ")} event moment ${imageIndex + 1}`} fill sizes="(max-width: 600px) 100vw, 65vw" /><figcaption>FRAME_{String(imageIndex + 1).padStart(2, "0")} / CHAPTER ARCHIVE</figcaption></figure>)}
          </section>
          <section className="event-description" data-reveal>
            <span>EVENT OVERVIEW / FULL BRIEF</span>
            <div>
              <h2>{event.type}</h2>
              <p>{event.overview}</p>
              <p>{event.meta}<br />STATUS: {event.status}<br />OPEN TO ALL STUDENTS</p>
              {event.slug === "hackathon-calendar" && <button className={`event-register-button ${registered ? "is-registered" : ""}`} type="button" onClick={() => setRegistered(true)} disabled={registered}><span>{registered ? "REGISTRATION RECORDED" : "REGISTER FOR HACKATHON"}</span><ArrowIcon /></button>}
            </div>
          </section>
        </article>
      </main>
      <footer className="event-detail-footer"><span>GFG // COLLEGE CHAPTER</span><span>EVENT RECORD / {String(index + 1).padStart(2, "0")}</span><span>© 2025 / CHAPTER ACTIVE</span></footer>
    </div>
  );
}
