"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { december2026Hackathons, type Hackathon } from "@/routes/events/hackathonData";
import styles from "./HomeMoments.module.css";

const motto = "BUILT BY STUDENTS. FOR WHAT'S NEXT.";

function parseDeadline(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
}

export default function HomeMoments() {
  const [copied, setCopied] = useState(false);
  const [nextDeadline, setNextDeadline] = useState<Hackathon | null | undefined>(undefined);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcoming = december2026Hackathons
        .filter((event) => parseDeadline(event.deadline).getTime() >= today.getTime())
        .sort((first, second) => first.deadline.localeCompare(second.deadline));
      setNextDeadline(upcoming[0] ?? null);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  async function copyMotto() {
    try {
      await navigator.clipboard.writeText(motto);
      setCopied(true);
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function moveMagnet(event: PointerEvent<HTMLAnchorElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.12;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.12;
    event.currentTarget.style.setProperty("--magnet-x", `${x}px`);
    event.currentTarget.style.setProperty("--magnet-y", `${y}px`);
  }

  function resetMagnet(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.setProperty("--magnet-x", "0px");
    event.currentTarget.style.setProperty("--magnet-y", "0px");
  }

  return (
    <section className={styles.section} aria-labelledby="home-moments-title">
      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {Array.from({ length: 4 }, (_, index) => <span key={index}>MAKE THINGS THAT MATTER <i>✳</i> FIND YOUR PEOPLE <i>✳</i> SHIP SOMETHING REAL <i>✳</i></span>)}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>YOUR NEXT MOVE / START HERE</span>
          <h2 id="home-moments-title">Pick a path.<br /><em>Make some noise.</em></h2>
          <p>Show up curious. Leave with people to build with and something real to show for it.</p>
          <button className={styles.motto} type="button" onClick={copyMotto} aria-label="Copy the chapter motto">
            {copied && <span className={styles.confetti} aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>}
            <span>{copied ? "COPIED TO CLIPBOARD" : "COPY OUR MOTTO"}</span>
            <strong>{motto}</strong>
            <span className={styles.copyIcon} aria-hidden="true">{copied ? "✓" : "↗"}</span>
          </button>
          <span className={styles.liveStatus} role="status" aria-live="polite">{copied ? "Nice. Pass it on." : ""}</span>
        </div>

        <div className={styles.paths}>
          <article className={`${styles.pathCard} ${styles.eventCard}`}>
            <span className={styles.cardIndex}>01 / SHOW UP</span>
            <span className={styles.cardGlyph} aria-hidden="true">↗</span>
            <h3>Find your next event.</h3>
            <p>Workshops, meetups, and the chapter schedule live here.</p>
            <details className={styles.eventDetails}>
              <summary>WHAT TO EXPECT <span aria-hidden="true">＋</span></summary>
              <ul>
                <li><Link href="/events">Browse sessions and event details.</Link></li>
                <li><Link href="/events/hackathon-calendar">Check hackathon deadlines.</Link></li>
                <li><Link href="/#domains">Find a team to build with.</Link></li>
              </ul>
            </details>
            <Link className={styles.pathLink} href="/events" onPointerMove={moveMagnet} onPointerLeave={resetMagnet}>EXPLORE EVENTS <span aria-hidden="true">→</span></Link>
          </article>
          <article className={`${styles.pathCard} ${styles.domainCard}`}>
            <span className={styles.cardIndex}>02 / FIND YOUR CREW</span>
            <span className={styles.cardGlyph} aria-hidden="true">✳</span>
            <h3>Build in a domain.</h3>
            <p>Explore teams, meet collaborators, and find a place to start.</p>
            <Link className={styles.pathLink} href="/#domains" onPointerMove={moveMagnet} onPointerLeave={resetMagnet}>MEET THE DOMAINS <span aria-hidden="true">→</span></Link>
          </article>
          <article className={`${styles.pathCard} ${styles.mentorCard}`}>
            <span className={styles.cardIndex}>03 / LEVEL UP</span>
            <span className={styles.cardGlyph} aria-hidden="true">✦</span>
            <h3>Learn from builders.</h3>
            <p>Get perspective from people who have been in the build loop.</p>
            <Link className={styles.pathLink} href="/mentors" onPointerMove={moveMagnet} onPointerLeave={resetMagnet}>MEET THE MENTORS <span aria-hidden="true">→</span></Link>
          </article>
        </div>

        <section className={styles.schedule} aria-labelledby="home-schedule-title">
          <div className={styles.scheduleHeading}>
            <span className={styles.eyebrow}>LIVE FROM THE CALENDAR</span>
            <h3 id="home-schedule-title">Next up.</h3>
          </div>
          {nextDeadline ? (
            <article className={styles.scheduleEvent}>
              <div>
                <span className={styles.scheduleMeta}>{nextDeadline.organiser} / {nextDeadline.type}</span>
                <h4>{nextDeadline.title}</h4>
                <time dateTime={nextDeadline.deadline}>{parseDeadline(nextDeadline.deadline).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}</time>
              </div>
              <a href={nextDeadline.link} target="_blank" rel="noreferrer">OPEN REGISTRATION <span aria-hidden="true">↗</span></a>
            </article>
          ) : (
            <div className={styles.scheduleEmpty} aria-live="polite">
              <span className={styles.scheduleStatus}>{nextDeadline === undefined ? "SYNCING THE SCHEDULE" : "NO UPCOMING DEADLINES POSTED"}</span>
              <p>{nextDeadline === undefined ? "Checking the chapter calendar…" : "When new hackathons are announced, they’ll show up here."}</p>
              <Link href="/events/hackathon-calendar">OPEN THE CALENDAR <span aria-hidden="true">→</span></Link>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
