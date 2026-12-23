"use client";

import Image from "next/image";
import { Bricolage_Grotesque } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import styles from "./Hero.module.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-hero-display",
  display: "swap",
});

function HeroIcon({
  name,
  small = false,
}: {
  name: "code" | "bolt" | "star" | "check" | "search" | "play" | "terminal" | "plus" | "layers" | "arrowDown";
  small?: boolean;
}) {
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

type AccentKey = "coral" | "purple" | "teal" | "yellow" | "orange" | "green";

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

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<number | null>(null);
  const [accent, setAccent] = useState<AccentKey>("green");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("gfg-accent") as AccentKey | null;
        if (saved && ACCENT_OPTIONS.some((o) => o.key === saved)) {
          setAccent(saved);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const selected = ACCENT_OPTIONS.find((o) => o.key === accent);
    if (!selected) return;
    document.documentElement.style.setProperty("--nb-shadow-color", selected.color);
    try {
      localStorage.setItem("gfg-accent", accent);
    } catch {
      // Ignore storage errors
    }
  }, [accent]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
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
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      className={`hero ${styles.heroNb} ${bricolage.variable}`}
    >
      <div className={styles.board}>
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
          <div className={styles.segBar} aria-hidden="true">
            <span className={`${styles.segCell} ${styles.segCellActive}`}>
              <span className={styles.segText}>Code</span>
            </span>
            <span className={styles.segCell}>
              <span className={`${styles.segText} ${styles.segTextMuted}`}>Learn</span>
            </span>
            <span className={styles.segCell}>
              <span className={`${styles.segText} ${styles.segTextMuted}`}>Build</span>
            </span>
          </div>
        </div>

        <div className={styles.cornerYellow} aria-hidden="true">
          <div className={styles.toggleGroup}>
            <div className={styles.toggleRow}>
              <span className={styles.togglePill}>
                <span className={styles.toggleKnob} />
              </span>
              <span className={styles.toggleText}>DEV MODE</span>
            </div>
            <div className={styles.toggleRow}>
              <span className={`${styles.togglePill} ${styles.togglePillOff}`}>
                <span className={styles.toggleKnob} />
              </span>
              <span className={`${styles.toggleText} ${styles.toggleTextMuted}`}>FOCUS</span>
            </div>
            <div className={styles.toggleRow}>
              <span className={styles.checkSquare}>
                <HeroIcon name="check" small />
              </span>
              <span className={styles.toggleText}>ACTIVE</span>
            </div>
          </div>
          <div className={styles.searchMock}>
            <HeroIcon name="search" small />
            <span className={styles.searchText}>SEARCH</span>
          </div>
        </div>

        <div className={styles.cornerPink} aria-hidden="true">
          <div className={styles.checkTile}>
            <HeroIcon name="check" small />
            <span className={styles.checkText}>RBU CHAPTER</span>
          </div>
          <div className={styles.discCluster}>
            <span className={`${styles.disc} ${styles.discCoral}`} />
            <span className={`${styles.disc} ${styles.discPurple}`} />
            <span className={`${styles.disc} ${styles.discTeal}`} />
            <span className={`${styles.disc} ${styles.discGreen}`} />
          </div>
        </div>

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

        <div className={styles.leftFlank} aria-hidden="true">
          <div className={styles.tagStack}>
            <div className={`${styles.tagRow} ${styles.tagCoral}`}>
              <HeroIcon name="code" small />
              <span className={styles.tagText}>CODE</span>
            </div>
            <div className={`${styles.tagRow} ${styles.tagPurple}`}>
              <HeroIcon name="terminal" small />
              <span className={styles.tagText}>BUILD</span>
            </div>
            <div className={`${styles.tagRow} ${styles.tagTeal}`}>
              <HeroIcon name="star" small />
              <span className={styles.tagText}>SHIP</span>
            </div>
          </div>

          <div className={styles.miniCard}>
            <div className={styles.miniCardHead}>
              <span className={styles.miniIconBox}>
                <HeroIcon name="bolt" small />
              </span>
              <span className={styles.miniCardTitle}>GFG RBU</span>
            </div>
            <div className={styles.miniCardCopy}>
              <span className={styles.miniCardLine}>Student developers</span>
              <span className={styles.miniCardBadge}>Learning together</span>
            </div>
          </div>
        </div>

        <div className={styles.center}>
          <div className={styles.emblemTile} aria-hidden="true">
            <Image
              className={styles.emblemLogo}
              src="/assets/gfg-logo.png"
              alt=""
              width={64}
              height={44}
              priority
            />
          </div>

          <h1 className={styles.headline}>
            <span className={styles.line}>WE DON&apos;T</span>{" "}
            <span className={styles.line}>
              JUST <em className={styles.codeWord}>CODE.</em>
            </span>{" "}
            <span className={styles.line}>
              <strong className={styles.buildWord}>WE BUILD.</strong>
            </span>
          </h1>

          <div className={styles.iconTileRow} aria-hidden="true">
            <span className={`${styles.iconTile} ${styles.tileYellow}`}>
              <HeroIcon name="play" small />
            </span>
            <span className={`${styles.iconTile} ${styles.tileTeal}`}>
              <HeroIcon name="layers" small />
            </span>
            <span className={`${styles.iconTile} ${styles.tileOrange}`}>
              <HeroIcon name="plus" small />
            </span>
            <span className={`${styles.iconTile} ${styles.tileCoral}`}>
              <HeroIcon name="code" small />
            </span>
          </div>
        </div>

        <div className={styles.rightFlank} aria-hidden="true">
          <div className={styles.menuMock}>
            <div className={styles.menuHead}>
              <span className={styles.menuHeadText}>CHAPTER</span>
              <HeroIcon name="code" small />
            </div>
            <div className={styles.menuItem}>
              <span className={styles.menuDot} />
              <span className={styles.menuItemText}>Events</span>
            </div>
            <div className={styles.menuItem}>
              <span className={`${styles.menuDot} ${styles.menuDotAlt}`} />
              <span className={styles.menuItemText}>Mentors</span>
            </div>
            <div className={styles.menuItem}>
              <span className={`${styles.menuDot} ${styles.menuDotThird}`} />
              <span className={styles.menuItemText}>Domains</span>
            </div>
          </div>

          <div className={styles.progressStack}>
            <div className={styles.progressTrack}>
              <div className={`${styles.progressFill} ${styles.fillCoral}`} />
            </div>
            <div className={styles.progressTrack}>
              <div className={`${styles.progressFill} ${styles.fillPurple}`} />
            </div>
            <div className={styles.progressTrack}>
              <div className={`${styles.progressFill} ${styles.fillGreen}`} />
            </div>
          </div>
        </div>

        <div className={`${styles.scrollCue} nb-scroll-cue`} aria-hidden="true">
          <HeroIcon name="arrowDown" small />
        </div>
      </div>
    </section>
  );
}
