"use client";

import Image from "next/image";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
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
  getTeams,
  type ApiEvent,
  type ApiTeamMember,
} from "@/lib/api";
import { domains } from "@/routes/domains/data";
import styles from "./Hero.module.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-hero-display",
  display: "swap",
});

type AccentKey = "coral" | "purple" | "teal" | "yellow" | "orange" | "green";
type SegmentKey = "explore" | "learn" | "contribute";

const ACCENT_OPTIONS: {
  key: AccentKey;
  label: string;
  color: string;
  dotClass: string;
}[] = [
  { key: "coral", label: "Coral accent", color: "#ff6b6b", dotClass: styles.dotCoral },
  { key: "purple", label: "Purple accent", color: "#a78bfa", dotClass: styles.dotPurple },
  { key: "teal", label: "Teal accent", color: "#4ecdc4", dotClass: styles.dotTeal },
  { key: "yellow", label: "Yellow accent", color: "#ffe066", dotClass: styles.dotYellow },
  { key: "orange", label: "Orange accent", color: "#ffa552", dotClass: styles.dotOrange },
  { key: "green", label: "GFG Green accent", color: "#43c667", dotClass: styles.dotGreen },
];

const SEGMENTS: { key: SegmentKey; label: string }[] = [
  { key: "explore", label: "Explore" },
  { key: "learn", label: "Learn" },
  { key: "contribute", label: "Contribute" },
];

const SEGMENT_CONTENT: Record<
  SegmentKey,
  {
    tags: { label: string; href: string; icon: IconName; colorClass: string }[];
    cardTitle: string;
    cardSubtitle: string;
    cardHref: string;
  }
> = {
  explore: {
    tags: [
      { label: "Domains", href: "/domains", icon: "code", colorClass: styles.tagCoral },
      { label: "Events", href: "/events", icon: "terminal", colorClass: styles.tagPurple },
      { label: "Mentors", href: "/mentors", icon: "star", colorClass: styles.tagTeal },
    ],
    cardTitle: "Explore GFG RBU",
    cardSubtitle: "Teams, events & chapter hubs",
    cardHref: "/domains",
  },
  learn: {
    tags: [
      { label: "Technical", href: "/domains/technical", icon: "code", colorClass: styles.tagCoral },
      { label: "Calendar", href: "/events/hackathon-calendar", icon: "terminal", colorClass: styles.tagPurple },
      { label: "Mentorship", href: "/mentors", icon: "star", colorClass: styles.tagTeal },
    ],
    cardTitle: "Learn & Grow",
    cardSubtitle: "DSA, Web, AI & peer guidance",
    cardHref: "/events/hackathon-calendar",
  },
  contribute: {
    tags: [
      { label: "GitHub", href: "https://github.com/tanishqkale91-cmd/gfgfrontend", icon: "code", colorClass: styles.tagCoral },
      { label: "Hackathons", href: "/events", icon: "terminal", colorClass: styles.tagPurple },
      { label: "Connect", href: "/#feedback-heading", icon: "star", colorClass: styles.tagTeal },
    ],
    cardTitle: "Build Together",
    cardSubtitle: "Join projects & chapter initiatives",
    cardHref: "/#feedback-heading",
  },
};

const RESOURCE_ITEMS = [
  { label: "Hackathon Calendar", category: "Resource", href: "/events/hackathon-calendar" },
  { label: "All Events", category: "Resource", href: "/events" },
  { label: "All Domains", category: "Resource", href: "/domains" },
  { label: "Mentors Directory", category: "Resource", href: "/mentors" },
  { label: "Connect & Feedback", category: "Resource", href: "/#feedback-heading" },
];

const GITHUB_URL = "https://github.com/tanishqkale91-cmd/gfgfrontend";

type IconName =
  | "code"
  | "bolt"
  | "star"
  | "check"
  | "search"
  | "play"
  | "terminal"
  | "plus"
  | "layers"
  | "arrowDown";

type SearchResult = {
  id: string;
  label: string;
  category: "Event" | "Mentor" | "Domain" | "Resource";
  href: string;
  external?: boolean;
};

type CommunityStats = {
  eventsCount: number | null;
  membersCount: number | null;
  mentorsCount: number | null;
  loading: boolean;
  error: boolean;
};

function HeroIcon({ name, small = false }: { name: IconName; small?: boolean }) {
  const cls = small ? `${styles.icon} ${styles.iconSm}` : styles.icon;
  switch (name) {
    case "code":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 7l-5 5 5 5" />
          <path d="M16 7l5 5-5 5" />
          <path d="M14 4l-4 16" />
        </svg>
      );
    case "bolt":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "star":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
    case "search":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      );
    case "play":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5l11 7-11 7V5z" />
        </svg>
      );
    case "terminal":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 8l5 4-5 4" />
          <path d="M12 16h7" />
        </svg>
      );
    case "plus":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "layers":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4l9 5-9 5-9-5 9-5z" />
          <path d="M3 14l9 5 9-5" />
        </svg>
      );
    case "arrowDown":
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v13" />
          <path d="M6 12l6 6 6-6" />
        </svg>
      );
  }
}

function SparkleShape({ points = 4 }: { points?: 4 | 5 }) {
  return (
    <svg className={styles.stickerSparkleIcon} viewBox="0 0 24 24" aria-hidden="true">
      {points === 4 ? (
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
      ) : (
        <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z" />
      )}
    </svg>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<number | null>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dataFetchedRef = useRef(false);

  const [accent, setAccent] = useState<AccentKey>("green");
  const [segment, setSegment] = useState<SegmentKey>("explore");
  const [devMode, setDevMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [showProgress, setShowProgress] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const [eventsData, setEventsData] = useState<ApiEvent[]>([]);
  const [mentorsData, setMentorsData] = useState<ApiTeamMember[]>([]);
  const [stats, setStats] = useState<CommunityStats>({
    eventsCount: null,
    membersCount: null,
    mentorsCount: null,
    loading: true,
    error: false,
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedAccent = localStorage.getItem("gfg-accent") as AccentKey | null;
        if (savedAccent && ACCENT_OPTIONS.some((o) => o.key === savedAccent)) {
          setAccent(savedAccent);
        }
        if (localStorage.getItem("gfg-dev-mode") === "true") {
          setDevMode(true);
        }
        if (localStorage.getItem("gfg-focus-mode") === "true") {
          setFocusMode(true);
        }
        const savedProgress = localStorage.getItem("gfg-show-progress");
        if (savedProgress === "false") {
          setShowProgress(false);
        }
      } catch {
        // Ignore storage access errors in restricted browsing modes
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Apply accent color CSS variable & persist
  useEffect(() => {
    const selected = ACCENT_OPTIONS.find((o) => o.key === accent);
    if (!selected) return;
    document.documentElement.style.setProperty("--nb-shadow-color", selected.color);
    try {
      localStorage.setItem("gfg-accent", accent);
    } catch {
      // ignore
    }
  }, [accent]);

  // Apply developer mode attribute & persist
  useEffect(() => {
    document.documentElement.dataset.devMode = devMode ? "true" : "false";
    try {
      localStorage.setItem("gfg-dev-mode", String(devMode));
    } catch {
      // ignore
    }
  }, [devMode]);

  // Apply focus mode attribute & persist
  useEffect(() => {
    document.documentElement.dataset.focusMode = focusMode ? "true" : "false";
    try {
      localStorage.setItem("gfg-focus-mode", String(focusMode));
    } catch {
      // ignore
    }
  }, [focusMode]);

  // Persist show-progress preference
  useEffect(() => {
    try {
      localStorage.setItem("gfg-show-progress", String(showProgress));
    } catch {
      // ignore
    }
  }, [showProgress]);

  // Pointer parallax (disabled in Focus Mode or reduced motion)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (focusMode) {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
      return;
    }
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    if (motionQuery.matches || !finePointer.matches) return;

    const handleMove = (event: PointerEvent) => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        el.style.setProperty("--mx", `${(nx * 16).toFixed(2)}px`);
        el.style.setProperty("--my", `${(ny * 12).toFixed(2)}px`);
      });
    };

    const handleLeave = () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    };

    el.addEventListener("pointermove", handleMove, { passive: true });
    el.addEventListener("pointerleave", handleLeave, { passive: true });
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
    };
  }, [focusMode]);

  // Fetch real community activity & statistics once
  useEffect(() => {
    if (dataFetchedRef.current) return;
    dataFetchedRef.current = true;
    const controller = new AbortController();

    async function loadCommunityData() {
      try {
        const [eventsRes, teamsRes, mentorsRes] = await Promise.allSettled([
          getEvents({ limit: 20 }, controller.signal),
          getTeams(undefined, controller.signal),
          getMentors(controller.signal),
        ]);

        if (controller.signal.aborted) return;

        let eventsCount: number | null = null;
        let membersCount: number | null = null;
        let mentorsCount: number | null = null;

        if (eventsRes.status === "fulfilled") {
          const list = Array.isArray(eventsRes.value?.events) ? eventsRes.value.events : [];
          setEventsData(list);
          eventsCount =
            typeof eventsRes.value?.total === "number"
              ? eventsRes.value.total
              : list.length;
        }

        if (teamsRes.status === "fulfilled") {
          const domainList = Array.isArray(teamsRes.value?.domains)
            ? teamsRes.value.domains
            : [];
          membersCount = domainList.reduce(
            (sum, d) => sum + (Array.isArray(d.members) ? d.members.length : 0),
            0,
          );
        }

        if (mentorsRes.status === "fulfilled") {
          const list = Array.isArray(mentorsRes.value?.domains)
            ? mentorsRes.value.domains.flatMap((d) =>
                Array.isArray(d.members) ? d.members : [],
              )
            : [];
          setMentorsData(list);
          mentorsCount = list.length;
        }

        const allFailed =
          eventsRes.status === "rejected" &&
          teamsRes.status === "rejected" &&
          mentorsRes.status === "rejected";

        setStats({
          eventsCount,
          membersCount,
          mentorsCount,
          loading: false,
          error: allFailed,
        });
      } catch {
        if (!controller.signal.aborted) {
          setStats((prev) => ({ ...prev, loading: false, error: true }));
        }
      }
    }

    loadCommunityData();
    return () => controller.abort();
  }, []);

  // Close search dropdown on outside click or Escape
  useEffect(() => {
    if (!searchOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  const searchResults = useMemo<SearchResult[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const all: SearchResult[] = [
      ...eventsData.map((event) => ({
        id: `event-${event._id}`,
        label: event.name,
        category: "Event" as const,
        href: `/events/${event._id}`,
      })),
      ...mentorsData.map((mentor, idx) => ({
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
      ...RESOURCE_ITEMS.map((item) => ({
        id: `res-${item.href}`,
        label: item.label,
        category: "Resource" as const,
        href: item.href,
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
  }, [searchQuery, eventsData, mentorsData]);

  const handleSegmentKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const idx = SEGMENTS.findIndex((s) => s.key === segment);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSegment(SEGMENTS[(idx + 1) % SEGMENTS.length].key);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSegment(SEGMENTS[(idx - 1 + SEGMENTS.length) % SEGMENTS.length].key);
      }
    },
    [segment],
  );

  const handleScrollNext = useCallback(() => {
    const heroEl = sectionRef.current;
    const next = heroEl?.nextElementSibling as HTMLElement | null;
    const target = next ?? document.getElementById("events");
    target?.scrollIntoView({
      behavior: focusMode ? "auto" : "smooth",
      block: "start",
    });
  }, [focusMode]);

  const handleScrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({
          behavior: focusMode ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [focusMode],
  );

  const activeContent = SEGMENT_CONTENT[segment];
  const recentActivity = eventsData.slice(0, 3);
  const maxStat = Math.max(
    stats.eventsCount ?? 0,
    stats.membersCount ?? 0,
    stats.mentorsCount ?? 0,
    1,
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className={`hero ${styles.heroNb} ${bricolage.variable} ${
        focusMode ? styles.focusModeActive : ""
      }`}
    >
      <div className={styles.board}>
        {/* Top chrome: Accent Color Selector + Segmented Controls */}
        <div className={styles.topChrome}>
          <div
            className={styles.swatchRow}
            role="group"
            aria-label="Accent color selector"
          >
            {ACCENT_OPTIONS.map((option) => {
              const active = accent === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  className={`${styles.swatchDot} ${option.dotClass} ${
                    active ? styles.swatchDotActive : ""
                  }`}
                  aria-label={option.label}
                  aria-pressed={active}
                  title={option.label}
                  onClick={() => setAccent(option.key)}
                />
              );
            })}
          </div>

          <div
            className={styles.segBar}
            role="tablist"
            aria-label="Homepage view mode"
            onKeyDown={handleSegmentKeyDown}
          >
            {SEGMENTS.map((seg) => {
              const active = segment === seg.key;
              return (
                <button
                  key={seg.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={seg.label}
                  title={seg.label}
                  tabIndex={active ? 0 : -1}
                  className={`${styles.segCell} ${
                    active ? styles.segCellActive : ""
                  }`}
                  onClick={() => setSegment(seg.key)}
                >
                  <span
                    className={`${styles.segLine} ${
                      active ? "" : styles.segLineMuted
                    }`}
                  />
                  <span className={styles.segLabel}>{seg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Settings Panel */}
        <div
          className={styles.cornerYellow}
          role="region"
          aria-label="Workspace settings"
        >
          <div className={styles.toggleGroup}>
            <div className={styles.toggleRow}>
              <button
                type="button"
                role="switch"
                aria-checked={devMode}
                aria-label="Developer Mode"
                title={devMode ? "Disable Developer Mode" : "Enable Developer Mode"}
                className={`${styles.togglePill} ${
                  devMode ? "" : styles.togglePillOff
                }`}
                onClick={() => setDevMode((v) => !v)}
              >
                <span className={styles.toggleKnob} />
              </button>
              <span className={styles.toggleText}>Dev Mode</span>
            </div>

            <div className={styles.toggleRow}>
              <button
                type="button"
                role="switch"
                aria-checked={focusMode}
                aria-label="Focus Mode"
                title={focusMode ? "Disable Focus Mode" : "Enable Focus Mode"}
                className={`${styles.togglePill} ${
                  focusMode ? "" : styles.togglePillOff
                }`}
                onClick={() => setFocusMode((v) => !v)}
              >
                <span className={styles.toggleKnob} />
              </button>
              <span className={styles.toggleText}>Focus</span>
            </div>

            <label className={styles.toggleRow} style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={showProgress}
                onChange={(e) => setShowProgress(e.target.checked)}
                className={styles.hiddenCheck}
                aria-label="Show My Progress"
              />
              <span
                className={`${styles.checkSquare} ${
                  showProgress ? "" : styles.checkSquareOff
                }`}
                aria-hidden="true"
              >
                {showProgress && <HeroIcon name="check" small />}
              </span>
              <span className={styles.toggleText}>Progress</span>
            </label>
          </div>

          <div ref={searchWrapRef} className={styles.searchWrap}>
            <div className={styles.searchMock}>
              <HeroIcon name="search" small />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search…"
                aria-label="Search events, mentors, domains, and resources"
                className={styles.searchInput}
              />
            </div>

            {searchOpen && (
              <div
                className={styles.searchDropdown}
                role="listbox"
                aria-label="Search results"
              >
                {searchResults.length === 0 ? (
                  <p className={styles.searchEmpty}>No matching items found.</p>
                ) : (
                  searchResults.map((item) =>
                    item.external ? (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.searchResult}
                        onClick={() => setSearchOpen(false)}
                      >
                        <span className={styles.searchResultLabel}>{item.label}</span>
                        <span className={styles.searchResultCat}>{item.category}</span>
                      </a>
                    ) : (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={styles.searchResult}
                        onClick={() => setSearchOpen(false)}
                      >
                        <span className={styles.searchResultLabel}>{item.label}</span>
                        <span className={styles.searchResultCat}>{item.category}</span>
                      </Link>
                    ),
                  )
                )}
              </div>
            )}
          </div>

          {devMode && (
            <div className={styles.devPanel} aria-label="Developer shortcuts">
              <Link href="/domains/technical" className={styles.devChip}>
                Tech Domain
              </Link>
              <Link href="/events/hackathon-calendar" className={styles.devChip}>
                Hackathons
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.devChip}
              >
                GitHub ↗
              </a>
            </div>
          )}
        </div>

        {/* Bottom-left decorative corner */}
        <div className={styles.cornerPink} aria-hidden="true">
          <div className={styles.checkTile}>
            <HeroIcon name="check" small />
            <span className={styles.checkBar} />
          </div>
          <div className={styles.discCluster}>
            <span className={`${styles.disc} ${styles.discCoral}`} />
            <span className={`${styles.disc} ${styles.discPurple}`} />
            <span className={`${styles.disc} ${styles.discTeal}`} />
            <span className={`${styles.disc} ${styles.discGreen}`} />
          </div>
        </div>

        {/* Decorative floating stickers */}
        <div className={styles.stickerLayer} aria-hidden="true">
          <span className={`${styles.sticker} ${styles.shapeSquare} ${styles.stickerSqOrange}`} />
          <span className={`${styles.sticker} ${styles.shapeSquare} ${styles.stickerDiamondTeal}`} />
          <span className={`${styles.sticker} ${styles.shapeSquare} ${styles.stickerSqYellow}`} />
          <span className={`${styles.sticker} ${styles.shapeSquare} ${styles.stickerSqGreen}`} />
          <span className={`${styles.sticker} ${styles.shapeSquare} ${styles.stickerSqPurple}`} />
          <span className={`${styles.sticker} ${styles.stickerStarTop}`}>
            <SparkleShape points={5} />
          </span>
          <span className={`${styles.sticker} ${styles.stickerSparkleBottom}`}>
            <SparkleShape points={4} />
          </span>
        </div>

        {/* Left flank interactive info cards (driven by segmented control) */}
        <div className={styles.leftFlank} aria-label={`${segment} highlights`}>
          <div className={styles.tagStack}>
            {activeContent.tags.map((tag) => {
              const isExternal = tag.href.startsWith("http");
              return isExternal ? (
                <a
                  key={tag.label}
                  href={tag.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.tagRow} ${tag.colorClass}`}
                >
                  <HeroIcon name={tag.icon} small />
                  <span className={styles.tagLabel}>{tag.label}</span>
                </a>
              ) : (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className={`${styles.tagRow} ${tag.colorClass}`}
                >
                  <HeroIcon name={tag.icon} small />
                  <span className={styles.tagLabel}>{tag.label}</span>
                </Link>
              );
            })}
          </div>

          <Link href={activeContent.cardHref} className={styles.miniCard}>
            <div className={styles.miniCardHead}>
              <span className={styles.miniIconBox}>
                <HeroIcon name="bolt" small />
              </span>
              <span className={styles.miniCardTitle}>{activeContent.cardTitle}</span>
            </div>
            <p className={styles.miniCardSub}>{activeContent.cardSubtitle}</p>
          </Link>
        </div>

        {/* Center hero focal column */}
        <div className={styles.center}>
          <Link
            href="/#home"
            className={styles.emblemTile}
            aria-label="GeeksforGeeks RBU Homepage"
            title="GFG RBU Home"
          >
            <Image
              className={styles.emblemLogo}
              src="/assets/gfg-logo.png"
              alt="GeeksforGeeks logo"
              width={64}
              height={44}
              priority
            />
          </Link>

          <h1 className={styles.headline}>
            <span className={styles.line}>WE DON&apos;T</span>{" "}
            <span className={styles.line}>
              JUST <em className={styles.codeWord}>CODE.</em>
            </span>{" "}
            <span className={styles.line}>
              <strong className={styles.buildWord}>WE BUILD.</strong>
            </span>
          </h1>

          {/* Four Hero Action Buttons */}
          <div
            className={styles.iconTileRow}
            role="group"
            aria-label="Quick hero actions"
          >
            <Link
              href="/domains"
              className={`${styles.iconTile} ${styles.tileYellow}`}
              aria-label="Explore Domains"
              title="Explore Domains"
            >
              <HeroIcon name="play" small />
            </Link>
            <Link
              href="/events"
              className={`${styles.iconTile} ${styles.tileTeal}`}
              aria-label="Explore Events"
              title="Explore Events"
            >
              <HeroIcon name="layers" small />
            </Link>
            <button
              type="button"
              className={`${styles.iconTile} ${styles.tileOrange}`}
              aria-label="Join Community"
              title="Join Community"
              onClick={() => handleScrollToSection("feedback-heading")}
            >
              <HeroIcon name="plus" small />
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.iconTile} ${styles.tileCoral}`}
              aria-label="GitHub Projects"
              title="GitHub Projects"
            >
              <HeroIcon name="code" small />
            </a>
          </div>
        </div>

        {/* Right flank: Real community activity card + real community statistics */}
        <div className={styles.rightFlank}>
          <div className={styles.menuMock} aria-label="Recent chapter activity">
            <div className={styles.menuHead}>
              <span className={styles.menuHeadTitle}>Activity</span>
              <HeroIcon name="code" small />
            </div>
            {stats.loading ? (
              <div className={styles.menuItem}>
                <span className={styles.menuDot} />
                <span className={styles.menuItemText}>Loading…</span>
              </div>
            ) : recentActivity.length > 0 ? (
              recentActivity.map((event, idx) => (
                <Link
                  key={event._id}
                  href={`/events/${event._id}`}
                  className={styles.menuItem}
                  title={event.name}
                >
                  <span
                    className={`${styles.menuDot} ${
                      idx === 1
                        ? styles.menuDotAlt
                        : idx === 2
                          ? styles.menuDotThird
                          : ""
                    }`}
                  />
                  <span className={styles.menuItemText}>{event.name}</span>
                </Link>
              ))
            ) : (
              <Link href="/events" className={styles.menuItem}>
                <span className={styles.menuDot} />
                <span className={styles.menuItemText}>Browse events</span>
              </Link>
            )}
          </div>

          {showProgress && (
            <div
              className={styles.progressStack}
              aria-label="Chapter community statistics"
            >
              <div
                className={styles.progressTrack}
                title={
                  stats.eventsCount !== null
                    ? `Events: ${stats.eventsCount}`
                    : "Events: unavailable"
                }
              >
                <div
                  className={`${styles.progressFill} ${styles.fillCoral}`}
                  style={{
                    width:
                      stats.eventsCount !== null
                        ? `${Math.max(12, Math.round((stats.eventsCount / maxStat) * 100))}%`
                        : "12%",
                  }}
                />
                <span className={styles.progressMeta}>
                  Events {stats.eventsCount ?? "—"}
                </span>
              </div>
              <div
                className={styles.progressTrack}
                title={
                  stats.membersCount !== null
                    ? `Members: ${stats.membersCount}`
                    : "Members: unavailable"
                }
              >
                <div
                  className={`${styles.progressFill} ${styles.fillPurple}`}
                  style={{
                    width:
                      stats.membersCount !== null
                        ? `${Math.max(12, Math.round((stats.membersCount / maxStat) * 100))}%`
                        : "12%",
                  }}
                />
                <span className={styles.progressMeta}>
                  Members {stats.membersCount ?? "—"}
                </span>
              </div>
              <div
                className={styles.progressTrack}
                title={
                  stats.mentorsCount !== null
                    ? `Mentors: ${stats.mentorsCount}`
                    : "Mentors: unavailable"
                }
              >
                <div
                  className={`${styles.progressFill} ${styles.fillGreen}`}
                  style={{
                    width:
                      stats.mentorsCount !== null
                        ? `${Math.max(12, Math.round((stats.mentorsCount / maxStat) * 100))}%`
                        : "12%",
                  }}
                />
                <span className={styles.progressMeta}>
                  Mentors {stats.mentorsCount ?? "—"}
                </span>
              </div>
              {stats.error && (
                <p className={styles.progressNote}>Live stats unavailable</p>
              )}
            </div>
          )}
        </div>

        {/* Bottom scroll indicator */}
        <button
          type="button"
          className={`${styles.scrollCue} nb-scroll-cue`}
          aria-label="Scroll to next section"
          title="Scroll down"
          onClick={handleScrollNext}
        >
          <HeroIcon name="arrowDown" small />
        </button>
      </div>
    </section>
  );
}
