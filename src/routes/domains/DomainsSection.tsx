import Link from "next/link";
import { domains } from "./data";
import styles from "./Domains.module.css";

export default function DomainsSection() {
  return (
    <div className={styles.catalog}>
      <div className={styles.topline}>
        <Link className="domain-back-link" href="/#home">
          ← Back home
        </Link>
      </div>

      <section className={styles.leadershipSection} aria-labelledby="leadership-heading">
        <header className={styles.leadershipSectionHeader}>
          <div>
            <span className={styles.eyebrow}>THE GFG RBU TEAM</span>
            <h1 id="leadership-heading">CHAPTER <em>LEADERSHIP.</em></h1>
          </div>
        </header>
        <div className={styles.leadershipGrid} aria-label="Explore leadership teams">
          {domains.slice(5).map((domain) => (
            <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug}>
              <span className={styles.cardTitle}>{domain.name}</span>
              <span className={styles.cardRule} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.domainSection} aria-labelledby="domains-heading">
        <header className={styles.heading}>
          <h2 id="domains-heading">DOMAIN</h2>
        </header>
        <div className={styles.domainGrid} aria-label="Explore our domains">
          {domains.slice(0, 5).map((domain) => (
            <Link className={styles.domainCard} href={`/domains/${domain.slug}`} key={domain.slug}>
              <span className={styles.cardTitle}>{domain.name}</span>
              <span className={styles.cardRule} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
