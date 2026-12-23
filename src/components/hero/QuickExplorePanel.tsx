"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  formatMemberName,
  getEvents,
  getMentors,
  type ApiEvent,
  type ApiTeamMember,
} from "@/lib/api";
import { domains } from "@/routes/domains/data";
import styles from "./QuickExplorePanel.module.css";

type SearchResult = {
  id: string;
  label: string;
  category: "Event" | "Mentor" | "Domain";
  href: string;
};

type DiscoveryItem = {
  label: string;
  category: "Event" | "Domain";
  href: string;
};

function PanelIcon({
  name,
}: {
  name: "search" | "close" | "calendar" | "users" | "grid" | "refresh" | "arrow";
}) {
  switch (name) {
    case "search":
      return (
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      );
    case "close":
      return (
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={styles.iconSm} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "users":
      return (
        <svg className={styles.iconSm} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M16.5 14c2.4.3 4.5 1.9 4.5 4.5" />
        </svg>
      );
    case "grid":
      return (
        <svg className={styles.iconSm} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
        </svg>
      );
    case "refresh":
      return (
        <svg className={styles.iconXs} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 12a8 8 0 1 1-2.3-5.6L20 9" />
          <path d="M20 4v5h-5" />
        </svg>
      );
    case "arrow":
      return (
        <svg className={styles.iconXs} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      );
  }
}

export default function QuickExplorePanel() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fetchedRef = useRef(false);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [mentors, setMentors] = useState<ApiTeamMember[]>([]);
  const [discoveryIdx, setDiscoveryIdx] = useState(0);

  // Lazy-fetch real backend events & mentors once on mount
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      const [eventsRes, mentorsRes] = await Promise.allSettled([
        getEvents({ limit: 30 }, controller.signal),
        getMentors(controller.signal),
      ]);

      if (controller.signal.aborted) return;

      if (eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value?.events)) {
        setEvents(eventsRes.value.events);
      }

      if (mentorsRes.status === "fulfilled" && Array.isArray(mentorsRes.value?.domains)) {
        setMentors(
          mentorsRes.value.domains.flatMap((d) =>
            Array.isArray(d?.members) ? d.members : [],
          ),
        );
      }

      setLoading(false);
    }

    load();
    return () => controller.abort();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const all: SearchResult[] = [
      ...events.map((event) => ({
        id: `event-${event._id}`,
        label: event.name,
        category: "Event" as const,
        href: `/events/${event._id}`,
      })),
      ...mentors.map((mentor, idx) => ({
        id: `mentor-${mentor._id ?? idx}`,
        label: formatMemberName(mentor) || "Chapter Mentor",
        category: "Mentor" as const,
        href: "/mentors",
      })),
      ...domains.map((domain) => ({
        id: `domain-${domain.slug}`,
        label: domain.name,
        category: "Domain" as const,
        href: `/domains/${domain.slug}`,
      })),
    ];

    if (!q) return all.slice(0, 6);
    return all
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [query, events, mentors]);

  const discoveryItems = useMemo<DiscoveryItem[]>(() => {
    const fromEvents: DiscoveryItem[] = events.slice(0, 5).map((e) => ({
      label: e.name,
      category: "Event",
      href: `/events/${e._id}`,
    }));
    const fromDomains: DiscoveryItem[] = domains.slice(0, 5).map((d) => ({
      label: d.name,
      category: "Domain",
      href: `/domains/${d.slug}`,
    }));
    return [...fromEvents, ...fromDomains];
  }, [events]);

  const activeDiscovery =
    discoveryItems[discoveryIdx % Math.max(discoveryItems.length, 1)] ?? null;

  const handleClear = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
        return;
      }
      if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
        setOpen(true);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev + 1) % results.length,
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
        );
      } else if (event.key === "Enter" && open && results[activeIndex]) {
        event.preventDefault();
        const target = results[activeIndex];
        setOpen(false);
        router.push(target.href);
      }
    },
    [open, results, activeIndex, router],
  );

  const cycleDiscovery = useCallback(() => {
    setDiscoveryIdx((prev) => prev + 1);
  }, []);

  return (
    <div ref={rootRef} className={styles.panel} role="region" aria-label="Quick Explore">
      <div className={styles.header}>
        <span className={styles.kicker}>QUICK EXPLORE</span>
      </div>

      {/* A. Search Interface */}
      <div className={styles.searchWrap}>
        <div className={styles.searchBar}>
          <PanelIcon name="search" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search events, mentors…"
            aria-label="Search events, mentors, and domains"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls="quick-explore-results"
            className={styles.input}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className={styles.clearBtn}
              aria-label="Clear search"
              title="Clear search"
            >
              <PanelIcon name="close" />
            </button>
          )}
        </div>

        {open && (
          <div
            id="quick-explore-results"
            className={styles.dropdown}
            role="listbox"
            aria-label="Search results"
          >
            {loading && results.length === 0 ? (
              <p className={styles.status}>Searching chapter content…</p>
            ) : results.length === 0 ? (
              <p className={styles.status}>No matches found.</p>
            ) : (
              results.map((item, idx) => (
                <Link
                  key={item.id}
                  href={item.href}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`${styles.result} ${
                    idx === activeIndex ? styles.resultActive : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setOpen(false)}
                >
                  <span className={styles.resultLabel}>{item.label}</span>
                  <span className={styles.resultTag}>{item.category}</span>
                </Link>
              ))
            )}
          </div>
        )}
      </div>

      {/* B. Interactive Category Navigation */}
      <nav className={styles.categories} aria-label="Explore categories">
        <Link href="/events" className={`${styles.catBtn} ${styles.catCoral}`}>
          <PanelIcon name="calendar" />
          <span>EVENTS</span>
        </Link>
        <Link href="/mentors" className={`${styles.catBtn} ${styles.catTeal}`}>
          <PanelIcon name="users" />
          <span>MENTORS</span>
        </Link>
        <Link href="/domains" className={`${styles.catBtn} ${styles.catPurple}`}>
          <PanelIcon name="grid" />
          <span>DOMAINS</span>
        </Link>
      </nav>

      {/* C. Interactive Discovery Element */}
      {activeDiscovery && (
        <div className={styles.discovery}>
          <div className={styles.discoveryHead}>
            <span className={styles.discoveryLabel}>EXPLORE SOMETHING NEW</span>
            {discoveryItems.length > 1 && (
              <button
                type="button"
                className={styles.refreshBtn}
                onClick={cycleDiscovery}
                aria-label="Show another suggestion"
                title="Next suggestion"
              >
                <PanelIcon name="refresh" />
              </button>
            )}
          </div>
          <Link href={activeDiscovery.href} className={styles.discoveryLink}>
            <span className={styles.discoveryText}>{activeDiscovery.label}</span>
            <PanelIcon name="arrow" />
          </Link>
        </div>
      )}
    </div>
  );
}
