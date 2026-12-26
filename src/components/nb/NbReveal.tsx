"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export function NbReveal({
  children,
  className = "",
  delay = 0,
  variant = "pop",
  fill = false,
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "pop" | "stamp" | "slide";
  fill?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      el.dataset.nbReady = "false";
      el.dataset.nbVisible = "true";
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      el.dataset.nbReady = "true";
      el.dataset.nbVisible = "true";
      return;
    }

    el.dataset.nbReady = "true";
    el.dataset.nbVisible = "false";

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.nbVisible = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const mergedStyle =
    delay || style
      ? ({
          ...style,
          ...(delay ? { "--nb-delay": `${delay}ms` } : {}),
        } as CSSProperties)
      : undefined;

  return (
    <div
      ref={ref}
      className={`nb-reveal ${fill ? "nb-reveal-fill" : ""} ${className}`.trim()}
      data-nb-variant={variant}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}
