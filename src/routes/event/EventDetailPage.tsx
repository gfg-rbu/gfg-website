"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { getEventById, getEvents, type ApiEvent } from "@/lib/api";
import type { EventDetail } from "./data";

const EventSpotlight = dynamic(() => import("@/components/events/EventSpotlight"));

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function formatEventDate(value?: string) {
  if (!value) return "DATE TBA";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(parsed)
    .toUpperCase();
}

function extractGalleryUrl(entry: unknown): string | null {
  if (typeof entry === "string") {
    const trimmed = entry.trim();
    return trimmed || null;
  }
  if (entry && typeof entry === "object") {
    const record = entry as Record<string, unknown>;
    const candidate = record.url ?? record.secure_url ?? record.src ?? record.image;
    if (typeof candidate === "string") {
      const trimmed = candidate.trim();
      return trimmed || null;
    }
  }
  return null;
}

export default function EventDetailPage({ event, index }: { event: EventDetail; index: number }) {
  const [registered, setRegistered] = useState(false);
  const lightMode = useSiteTheme();

  const isLiveEventList = event.slug === "recent-events" || event.slug === "upcoming-events";
  const [apiEvents, setApiEvents] = useState<ApiEvent[]>([]);
  const [loading, setLoading] = useState(isLiveEventList);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<ApiEvent | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const openerRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const lastOpenerIdRef = useRef<string | null>(null);

  const handleRetry = useCallback(() => {
    setRetryToken((current) => current + 1);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [event.slug]);

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
  }, [lightMode]);

  useEffect(() => {
    if (!isLiveEventList) return;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getEvents(
          event.slug === "upcoming-events" ? { upcoming: true } : {},
          controller.signal,
        );
        const eventsList = Array.isArray(data?.events) ? data.events : [];
        const sorted = [...eventsList].sort((a, b) => {
          const timeA = new Date(a.startDate).getTime() || 0;
          const timeB = new Date(b.startDate).getTime() || 0;
          return event.slug === "upcoming-events" ? timeA - timeB : timeB - timeA;
        });
        setApiEvents(sorted);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Could not load events.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [event.slug, isLiveEventList, retryToken]);

  const closeSpotlight = useCallback(() => {
    const returnId = lastOpenerIdRef.current;
    requestIdRef.current += 1;
    setSelectedEventId(null);
    setSelectedEvent(null);
    setDetailError(null);
    setDetailLoading(false);

    if (returnId) {
      requestAnimationFrame(() => {
        const button = openerRefs.current.get(returnId);
        if (!button) return;
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        button.closest("article")?.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "nearest",
        });
        button.focus({ preventScroll: true });
      });
    }
  }, []);

  async function toggleEventDetail(id: string) {
    if (selectedEventId === id) {
      closeSpotlight();
      return;
    }
    const reqId = ++requestIdRef.current;
    lastOpenerIdRef.current = id;
    setSelectedEventId(id);
    setSelectedEvent(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const data = await getEventById(id);
      if (requestIdRef.current !== reqId) return;
      setSelectedEvent(data.event);
    } catch (err) {
      if (requestIdRef.current !== reqId) return;
      setDetailError(err instanceof Error ? err.message : "Could not load event details.");
    } finally {
      if (requestIdRef.current === reqId) {
        setDetailLoading(false);
      }
    }
  }

  const baseSelectedEvent = selectedEventId
    ? apiEvents.find((item) => item._id === selectedEventId) ?? null
    : null;
  const spotlightEvent =
    selectedEventId && selectedEvent && selectedEvent._id === selectedEventId
      ? selectedEvent
      : baseSelectedEvent;

  const effectiveLoading = isLiveEventList && loading;
  const effectiveError = isLiveEventList ? error : null;
  const liveGalleryImages = isLiveEventList
    ? apiEvents.flatMap((item) =>
        (Array.isArray(item?.gallery) ? item.gallery : [])
          .map((entry) => extractGalleryUrl(entry))
          .filter((src): src is string => Boolean(src))
          .map((src) => ({ src, eventName: item.name ?? "Event" })),
      )
    : [];
  const isUpcomingEvents = event.slug === "upcoming-events";
  const metadata = isUpcomingEvents
    ? [
        ["EVENTS", effectiveLoading ? "LOADING..." : String(apiEvents.length)],
        ["DESCRIPTION", event.overview],
      ]
    : isLiveEventList
      ? [
          ["EVENTS", effectiveLoading ? "LOADING..." : String(apiEvents.length)],
          ["STATUS", event.status],
        ]
      : [
          ...(event.registration ? [["REGISTRATION", event.registration]] : []),
          ["STATUS", event.status],
        ];

  return (
    <div className={`app event-detail-page ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="events" />
      <main>
        <article className="event-detail">
          <NbSectionDecor corner="tr" color="purple" />
          <Link className="domain-back-link" href="/events"><span aria-hidden="true">←</span> Back to events</Link>
          <NbReveal variant="stamp">
            <header className="event-detail-header nb-section-head">
              <span>EVENT / {String(index + 1).padStart(2, "0")} / {event.type}</span>
              <h1>{event.title.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
              <p>{event.meta}</p>
            </header>
          </NbReveal>
          <NbReveal variant="slide" delay={80}>
            <section className="event-info-strip" aria-label="Event information">
              {metadata.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  {label === "DESCRIPTION" ? (
                    <p className="event-info-desc">{value}</p>
                  ) : (
                    <strong>{value}</strong>
                  )}
                </div>
              ))}
            </section>
          </NbReveal>

          {isLiveEventList && (
            <section className="event-recent-list" aria-label={event.slug === "upcoming-events" ? "Upcoming events" : "Chapter events archive"}>
              <span>{event.slug === "upcoming-events" ? "UPCOMING SCHEDULE" : "CHAPTER EVENTS ARCHIVE"}</span>
              {spotlightEvent && (
                <EventSpotlight
                  event={spotlightEvent}
                  loading={detailLoading}
                  error={detailError}
                  onClose={closeSpotlight}
                />
              )}
              {effectiveLoading ? (
                <div className="event-recent-grid" role="status" aria-live="polite" aria-busy="true">
                  {[0, 1, 2].map((skeleton) => (
                    <article className="event-recent-card" key={skeleton} aria-hidden="true">
                      <div className="event-recent-meta">
                        <span>LOADING</span>
                        <time>DATE: ···</time>
                      </div>
                      <h2>Loading event…</h2>
                      <p>Fetching latest chapter event details.</p>
                    </article>
                  ))}
                </div>
              ) : effectiveError ? (
                <div className="event-recent-card" role="alert">
                  <div className="event-recent-meta">
                    <span>ERROR</span>
                    <time>UNAVAILABLE</time>
                  </div>
                  <h2>Could not load events</h2>
                  <p>{effectiveError}</p>
                  <button type="button" className="nb-btn nb-btn-primary" style={{ marginTop: "14px" }} onClick={handleRetry}>
                    RETRY
                  </button>
                </div>
              ) : apiEvents.length === 0 ? (
                <div className="event-recent-card" role="status" aria-live="polite">
                  <div className="event-recent-meta">
                    <span>{event.slug === "upcoming-events" ? "UPCOMING" : "ARCHIVE"}</span>
                    <time>EMPTY</time>
                  </div>
                  <h2>Nothing here yet</h2>
                  <p>
                    {event.slug === "upcoming-events"
                      ? "No upcoming events are scheduled right now."
                      : "No chapter events have been published yet."}
                  </p>
                </div>
              ) : (
                <div className="event-recent-grid">
                  {apiEvents.map((item, idx) => {
                    const isExpanded = selectedEventId === item._id;

                    return (
                      <NbReveal key={item._id} delay={Math.min(idx * 60, 240)} fill>
                        <article className={`event-recent-card ${isExpanded ? "is-selected" : ""}`.trim()}>
                          <div className="event-recent-meta">
                            <span>{(item.registrationStatus ?? "EVENT").toUpperCase()}</span>
                            <time dateTime={item.startDate}>DATE: {formatEventDate(item.startDate)}</time>
                          </div>
                          {item.image && (
                            <div
                              className="nb-photo-frame"
                              style={{
                                aspectRatio: "16 / 10",
                                marginBottom: "14px",
                              }}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image}
                                alt={item.name}
                                className="nb-photo-img"
                                loading="lazy"
                                decoding="async"
                              />
                            </div>
                          )}
                          <h2>{item.name}</h2>
                          {(item.shortDescription || item.description) && (
                            <p className="event-recent-desc">{item.shortDescription || item.description}</p>
                          )}
                          {item.venue && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px", fontSize: "11px" }}>
                              <span className="nb-chip">{item.venue}</span>
                            </div>
                          )}
                          <div className="event-recent-actions">
                            <button
                              ref={(node) => {
                                openerRefs.current.set(item._id, node);
                              }}
                              type="button"
                              className={`nb-btn ${isExpanded ? "nb-btn-yellow" : "nb-btn-primary"}`}
                              style={{ fontSize: "11px", padding: "8px 14px" }}
                              onClick={() => toggleEventDetail(item._id)}
                              aria-expanded={isExpanded}
                              aria-controls="event-spotlight"
                            >
                              {isExpanded ? "HIDE DETAILS" : "READ FULL BRIEF"}
                            </button>
                          </div>
                        </article>
                      </NbReveal>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {isLiveEventList && !effectiveLoading && !effectiveError && liveGalleryImages.length > 0 && (
            <NbReveal variant="pop" delay={80}>
              <section className="event-gallery" aria-label={`${event.title.replace(/\n/g, " ")} gallery`}>
                {liveGalleryImages.map((image, imageIndex) => (
                  <figure key={`${image.src}-${imageIndex}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.src}
                      alt={`${image.eventName} photo ${imageIndex + 1}`}
                      loading="lazy"
                      decoding="async"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <figcaption>
                      FRAME_{String(imageIndex + 1).padStart(2, "0")} / {image.eventName}
                    </figcaption>
                  </figure>
                ))}
              </section>
            </NbReveal>
          )}

          {!isLiveEventList && (
            <>
              <NbReveal variant="pop" delay={80}>
                <section className="event-gallery" aria-label={`${event.title.replace(/\n/g, " ")} images`}>
                  {[0, 1, 2].map((imageIndex) => (
                    <figure key={imageIndex}>
                      <Image
                        src={event.image}
                        alt={`${event.title.replace(/\n/g, " ")} event moment ${imageIndex + 1}`}
                        fill
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 600px) 100vw, 65vw"
                      />
                      <figcaption>FRAME_{String(imageIndex + 1).padStart(2, "0")} / CHAPTER ARCHIVE</figcaption>
                    </figure>
                  ))}
                </section>
              </NbReveal>
              <NbReveal variant="slide" delay={80}>
                <section className="event-description">
                  <span>EVENT OVERVIEW / FULL BRIEF</span>
                  <div>
                    <h2>{event.type}</h2>
                    {event.overview && <p>{event.overview}</p>}
                    <p>{event.meta}<br />STATUS: {event.status}<br />OPEN TO ALL STUDENTS</p>
                    {event.slug === "hackathon-calendar" && (
                      <button
                        className={`event-register-button ${registered ? "is-registered" : ""}`}
                        type="button"
                        onClick={() => setRegistered(true)}
                        disabled={registered}
                      >
                        <span>{registered ? "REGISTRATION RECORDED" : "REGISTER FOR HACKATHON"}</span>
                        <ArrowIcon />
                      </button>
                    )}
                  </div>
                </section>
              </NbReveal>
            </>
          )}
        </article>
      </main>
      <footer className="event-detail-footer">
        <span>GFG // COLLEGE CHAPTER</span>
        <span>EVENT RECORD / {String(index + 1).padStart(2, "0")}</span>
        <span>© 2026 / CHAPTER ACTIVE</span>
      </footer>
    </div>
  );
}
