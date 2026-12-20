"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./HomeScroll.module.css";

function SectionPlaceholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`${styles.sectionPlaceholder} ${className}`} role="status" aria-label={`Loading ${label}`} aria-busy="true">
      <span className={styles.placeholderKicker}>GFG / {label}</span>
      <span className={styles.placeholderLine} />
      <span className={styles.placeholderBlock} />
    </div>
  );
}

const EventsSection = dynamic(() => import("@/routes/events/EventsSection"), {
  loading: () => <SectionPlaceholder label="EVENTS" />,
});
const DomainsSection = dynamic(() => import("@/routes/domains/DomainsSection"), {
  loading: () => <SectionPlaceholder label="DOMAINS" className={styles.domainPlaceholder} />,
});

function DeferredSection({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setShouldLoad(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px", threshold: 0 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div id={id} ref={sectionRef} className={`${styles.section} ${className}`}>
      {shouldLoad ? children : <SectionPlaceholder label={label} className={className} />}
    </div>
  );
}

export default function HomeScrollSections() {
  return (
    <>
      <DeferredSection id="events" label="EVENTS" className={styles.events}>
        <EventsSection />
      </DeferredSection>
      <DeferredSection id="domains" label="DOMAINS" className={styles.domains}>
        <DomainsSection />
      </DeferredSection>
    </>
  );
}
