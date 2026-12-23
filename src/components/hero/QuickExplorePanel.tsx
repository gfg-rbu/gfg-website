"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./QuickExplorePanel.module.css";

export default function QuickExplorePanel() {
  const [happy, setHappy] = useState(false);
  const [sparkPop, setSparkPop] = useState<number | null>(null);
  const happyTimer = useRef<number | null>(null);
  const sparkTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (happyTimer.current !== null) window.clearTimeout(happyTimer.current);
      if (sparkTimer.current !== null) window.clearTimeout(sparkTimer.current);
    };
  }, []);

  const handleMascotClick = () => {
    setHappy(true);
    if (happyTimer.current !== null) window.clearTimeout(happyTimer.current);
    happyTimer.current = window.setTimeout(() => setHappy(false), 1100);
  };

  const handleSparkClick = (index: number) => {
    setSparkPop(index);
    if (sparkTimer.current !== null) window.clearTimeout(sparkTimer.current);
    sparkTimer.current = window.setTimeout(() => setSparkPop(null), 550);
  };

  return (
    <div className={styles.stage} aria-label="Playful corner mascot illustration">
      {/* Floating retro sticker stars */}
      <button
        type="button"
        className={`${styles.spark} ${styles.sparkOne} ${
          sparkPop === 1 ? styles.sparkPop : ""
        }`}
        onClick={() => handleSparkClick(1)}
        aria-label="Pop coral star"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
        </svg>
      </button>

      <button
        type="button"
        className={`${styles.spark} ${styles.sparkTwo} ${
          sparkPop === 2 ? styles.sparkPop : ""
        }`}
        onClick={() => handleSparkClick(2)}
        aria-label="Pop teal dot"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
        </svg>
      </button>

      <button
        type="button"
        className={`${styles.spark} ${styles.sparkThree} ${
          sparkPop === 3 ? styles.sparkPop : ""
        }`}
        onClick={() => handleSparkClick(3)}
        aria-label="Pop purple sparkle"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.5l2.8 6 6.7.9-4.9 4.5 1.2 6.6L12 17.3l-5.8 3.2 1.2-6.6L2.5 9.4l6.7-.9L12 2.5z" />
        </svg>
      </button>

      {/* Cute neo-brutalist mascot sticker */}
      <button
        type="button"
        className={`${styles.mascotBtn} ${happy ? styles.isHappy : ""}`}
        onClick={handleMascotClick}
        aria-label="Wave at mascot"
      >
        {happy && (
          <span className={styles.heartPop} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 20.5s-7-4.4-9-8.8C1.5 8.3 3.7 5 7 5c2 0 3.5 1.1 5 2.8C13.5 6.1 15 5 17 5c3.3 0 5.5 3.3 4 6.7-2 4.4-9 8.8-9 8.8z" />
            </svg>
          </span>
        )}

        <svg className={styles.mascotSvg} viewBox="0 0 130 112" aria-hidden="true">
          {/* Offset shadow */}
          <ellipse cx="67" cy="100" rx="34" ry="7" fill="#111111" opacity="0.22" />

          {/* Tiny waving arm */}
          <g className={styles.arm}>
            <path
              d="M95 58 C110 50, 117 38, 111 32 C106 27, 98 34, 91 45"
              fill="#fffdf8"
              stroke="#111111"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Little left arm */}
          <path
            d="M35 60 C23 64, 18 72, 23 77 C27 81, 34 75, 39 67"
            fill="#fffdf8"
            stroke="#111111"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Cute little leaf sprout */}
          <g className={styles.sprout}>
            <path
              d="M65 26 C65 16, 65 12, 65 10"
              fill="none"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M65 15 C56 4, 44 6, 46 15 C48 21, 59 20, 65 15 Z"
              fill="#43c667"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M65 13 C74 2, 86 5, 84 14 C82 20, 71 19, 65 13 Z"
              fill="#4ecdc4"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Rounded friendly body */}
          <path
            d="M31 74 C29 44, 43 24, 65 24 C87 24, 101 44, 99 74 C97 92, 83 96, 65 96 C47 96, 33 92, 31 74 Z"
            fill="#fffdf8"
            stroke="#111111"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />

          {/* Little feet */}
          <ellipse cx="52" cy="95" rx="9" ry="5.5" fill="#43c667" stroke="#111111" strokeWidth="3.5" />
          <ellipse cx="78" cy="95" rx="9" ry="5.5" fill="#43c667" stroke="#111111" strokeWidth="3.5" />

          {/* Rosy coral cheeks */}
          <ellipse cx="47" cy="67" rx="7" ry="4.5" fill="#ff6b6b" opacity="0.65" />
          <ellipse cx="83" cy="67" rx="7" ry="4.5" fill="#ff6b6b" opacity="0.65" />

          {/* Eyes (happy arcs when clicked, blinking dots when idle) */}
          {happy ? (
            <>
              <path
                d="M46 58 Q51 51 56 58"
                fill="none"
                stroke="#111111"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M74 58 Q79 51 84 58"
                fill="none"
                stroke="#111111"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          ) : (
            <g className={styles.eyes}>
              <circle cx="51" cy="57" r="4.8" fill="#111111" />
              <circle cx="49.5" cy="55.3" r="1.5" fill="#fffdf8" />
              <circle cx="79" cy="57" r="4.8" fill="#111111" />
              <circle cx="77.5" cy="55.3" r="1.5" fill="#fffdf8" />
            </g>
          )}

          {/* Friendly smile */}
          <path
            d={happy ? "M57 68 Q65 79 73 68" : "M59 68 Q65 74 71 68"}
            fill={happy ? "#ff6b6b" : "none"}
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
