import Link from "next/link";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { domains } from "./data";
import styles from "./Domains.module.css";

function HexFrame() {
  return (
    <svg className="nb-hex-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon className="nb-hex-shadow" points="54,6 98,29 98,77 54,99 10,77 10,29" />
      <polygon className="nb-hex-face" points="50,3 94,26 94,74 50,96 6,74 6,26" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function DomainsSection() {
  return (
    <div className={`${styles.catalog} nb-domains`}>
      <NbSectionDecor corner="tr" color="pink" />
      <div className={`${styles.topline} nb-domains-topline`}>
        <Link className="domain-back-link" href="/#home">
          ← Back home
        </Link>
      </div>

      <section className={`${styles.leadershipSection} nb-domains-group`} aria-labelledby="leadership-heading">
        <NbReveal variant="stamp">
          <header className={`${styles.leadershipSectionHeader} nb-domains-header nb-section-head`}>
            <div>
              <span className={`${styles.eyebrow} nb-domains-eyebrow`}>THE GFG RBU TEAM</span>
              <h1 id="leadership-heading" className="nb-domains-heading">CHAPTER <em>LEADERSHIP.</em></h1>
            </div>
          </header>
        </NbReveal>
        <div className={`${styles.leadershipGrid} nb-domains-lead-grid`} aria-label="Explore leadership teams">
          {domains.slice(5).map((domain, index) => (
            <NbReveal key={domain.slug} delay={Math.min(index * 70, 210)}>
              <Link className={`${styles.domainCard} nb-domain-card`} href={`/domains/${domain.slug}`}>
                <HexFrame />
                <span className={`${styles.cardTitle} nb-domain-title`}>{domain.name}</span>
                <span className={`${styles.cardRule} nb-domain-rule`} aria-hidden="true" />
              </Link>
            </NbReveal>
          ))}
          <NbReveal delay={210}>
            <Link className={`${styles.domainCard} nb-domain-card`} href="/mentors">
              <HexFrame />
              <span className={`${styles.cardTitle} nb-domain-title`}>Mentors</span>
              <span className={`${styles.cardRule} nb-domain-rule`} aria-hidden="true" />
            </Link>
          </NbReveal>
        </div>
      </section>

      <section className={`${styles.domainSection} nb-domains-group nb-domains-main`} aria-labelledby="domains-heading">
        <NbReveal variant="stamp">
          <header className={`${styles.heading} nb-domains-header nb-section-head`}>
            <h2 id="domains-heading" className="nb-domains-heading">DOMAIN</h2>
          </header>
        </NbReveal>
        <div className={`${styles.domainGrid} nb-domains-grid`} aria-label="Explore our domains">
          {domains.slice(0, 5).map((domain, index) => (
            <NbReveal key={domain.slug} delay={Math.min(index * 60, 240)}>
              <Link className={`${styles.domainCard} nb-domain-card`} href={`/domains/${domain.slug}`}>
                <HexFrame />
                <span className={`${styles.cardTitle} nb-domain-title`}>{domain.name}</span>
                <span className={`${styles.cardRule} nb-domain-rule`} aria-hidden="true" />
              </Link>
            </NbReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
