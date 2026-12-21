"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent } from "react";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { eventDetails } from "@/routes/event/data";
import styles from "./EventsCatalog.module.css";

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function tiltCard(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  event.currentTarget.style.setProperty("--event-tilt-x", `${(-y * 3.5).toFixed(2)}deg`);
  event.currentTarget.style.setProperty("--event-tilt-y", `${(x * 4.5).toFixed(2)}deg`);
}

function resetCardTilt(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.setProperty("--event-tilt-x", "0deg");
  event.currentTarget.style.setProperty("--event-tilt-y", "0deg");
}

export default function EventsSection() {
  return (
    <section className={`${styles.catalog} nb-events`} aria-label="Chapter events">
      <NbSectionDecor corner="tr" color="yellow" />
      <Link className="domain-back-link" href="/#home"><span aria-hidden="true">←</span> Back home</Link>

      <NbReveal variant="stamp">
        <header className={`${styles.sectionTitle} nb-events-header nb-section-head`}>
          <div className="section-kicker"><span>01</span><span>EVENTS</span></div>
          <h1 className={`${styles.sectionHeading} nb-events-heading`}>
            CHAPTER
            <br />
            <i>EVENTS.</i>
          </h1>
        </header>
      </NbReveal>

      <div className={`${styles.grid} nb-events-grid`}>
        {eventDetails.map((event, index) => (
          <NbReveal key={event.slug} delay={Math.min(index * 70, 280)} fill>
            <Link className={`${styles.card} nb-card nb-event-card`} href={`/events/${event.slug}`} onPointerMove={tiltCard} onPointerLeave={resetCardTilt}>
              <div className={`${styles.image} nb-event-image`}>
                <Image src={event.image} alt="" fill loading="lazy" decoding="async" sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
                <span className={`${styles.stamp} nb-badge nb-event-stamp`}>{event.stamp}</span>
              </div>
              <div className={`${styles.content} nb-event-content`}>
                <span className={`${styles.index} nb-event-index`}>EVENT_{String(index + 1).padStart(2, "0")} / {event.type}</span>
                <h2 className={`${styles.cardTitle} nb-event-title`}>{event.title.replace(/\n/g, " ")}</h2>
                {event.overview && <p className={`${styles.overview} nb-event-overview`}>{event.overview}</p>}
                <span className={`${styles.cardAction} nb-btn nb-btn-primary nb-event-cta`}>VIEW DETAILS <ArrowIcon /></span>
              </div>
            </Link>
          </NbReveal>
        ))}
      </div>
    </section>
  );
}
