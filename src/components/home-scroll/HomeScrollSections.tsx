import EventsCatalogPage from "@/routes/events/EventsCatalogPage";
import DomainCatalogPage from "@/routes/domains/DomainCatalogPage";
import styles from "./HomeScrollSections.module.css";

export default function HomeScrollSections() {
  return (
    <>
      <section id="events" className={`${styles.section} scroll-mt-24`} aria-label="Events">
        <EventsCatalogPage embedded />
      </section>
      <section id="domains" className={`${styles.section} scroll-mt-24`} aria-label="Domains">
        <DomainCatalogPage embedded />
      </section>
    </>
  );
}
