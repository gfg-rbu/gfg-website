import EventsSection from "@/routes/events/EventsSection";
import DomainsSection from "@/routes/domains/DomainsSection";
import styles from "./HomeScroll.module.css";

export default function HomeScrollSections() {
  return (
    <>
      <div id="events" className={styles.section}>
        <EventsSection />
      </div>
      <div id="domains" className={styles.section}>
        <DomainsSection />
      </div>
    </>
  );
}
