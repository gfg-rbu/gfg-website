"use client";

import { useEffect, useRef } from "react";
import type { ApiEvent } from "@/lib/api";
import styles from "./EventSpotlight.module.css";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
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

export default function EventSpotlight({
  event,
  loading,
  error,
  onClose,
}: {
  event: ApiEvent;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    const heading = headingRef.current;
    if (!panel) return;

    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";

    panel.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });

    heading?.focus({ preventScroll: true });
  }, [event._id]);

  useEffect(() => {
    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const descriptionParagraphs = (event.description ?? "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  const showShortSeparately =
    Boolean(event.shortDescription) &&
    event.shortDescription?.trim() !== event.description?.trim();

  const galleryImages = Array.isArray(event.gallery)
    ? event.gallery
        .map((entry: unknown) => {
          if (typeof entry === "string") return entry.trim() || null;
          if (entry && typeof entry === "object") {
            const record = entry as Record<string, unknown>;
            const candidate = record.url ?? record.secure_url ?? record.src ?? record.image;
            return typeof candidate === "string" ? candidate.trim() || null : null;
          }
          return null;
        })
        .filter((url): url is string => Boolean(url))
    : [];

  return (
    <section
      ref={panelRef}
      id="event-spotlight"
      className={styles.spotlight}
      role="region"
      aria-labelledby="event-spotlight-title"
    >
      <div className={styles.topBar}>
        <div className={styles.metaChips}>
          <span className={styles.statusChip}>
            {(event.registrationStatus ?? "EVENT").toUpperCase()}
          </span>
          <time className={styles.dateChip} dateTime={event.startDate}>
            DATE: {formatEventDate(event.startDate)}
          </time>
        </div>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Hide details"
        >
          <CloseIcon />
        </button>
      </div>

      <div
        key={event._id}
        className={`${styles.body} ${!event.image ? styles.bodyNoImage : ""}`.trim()}
      >
        {event.image && (
          <div className={styles.posterWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.image}
              alt={event.name}
              className={styles.posterImg}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        <div className={styles.details}>
          <h3
            ref={headingRef}
            id="event-spotlight-title"
            className={styles.title}
            tabIndex={-1}
          >
            {event.name}
          </h3>

          {showShortSeparately && (
            <p className={styles.shortDesc}>{event.shortDescription}</p>
          )}

          {event.venue && (
            <div className={styles.tags}>
              <span className="nb-chip nb-chip-teal">{event.venue}</span>
            </div>
          )}

          <div className={styles.briefBlock}>
            {loading ? (
              <p className={styles.briefText}>Loading full brief…</p>
            ) : error ? (
              <p className={styles.errorBox} role="alert">
                {error}
              </p>
            ) : (
              <>
                {event.theme && (
                  <p className={styles.themeLine}>
                    <strong>Theme:</strong> {event.theme}
                  </p>
                )}
                {descriptionParagraphs.length > 0 ? (
                  descriptionParagraphs.map((paragraph, idx) => (
                    <p key={idx} className={styles.briefText}>
                      {paragraph}
                    </p>
                  ))
                ) : (
                  event.shortDescription && (
                    <p className={styles.briefText}>{event.shortDescription}</p>
                  )
                )}
                {event.endDate && (
                  <p className={styles.endMeta}>
                    <strong>Ends:</strong> {formatEventDate(event.endDate)}
                  </p>
                )}
              </>
            )}
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className="nb-btn nb-btn-primary"
              onClick={onClose}
            >
              HIDE DETAILS
            </button>
          </div>
        </div>
      </div>

      {galleryImages.length > 0 && (
        <div className={styles.gallerySection} aria-label={`${event.name} gallery`}>
          <span className={styles.galleryLabel}>EVENT GALLERY</span>
          <div className={styles.galleryGrid}>
            {galleryImages.map((src, idx) => (
              <figure key={`${src}-${idx}`} className={styles.galleryItem}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${event.name} photo ${idx + 1}`}
                  className={styles.galleryImg}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
