"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { domains, getDomain } from "./data";
import styles from "./Domains.module.css";

export default function DomainDetailPage({ slug }: { slug: string }) {
  const lightMode = useSiteTheme();
  const domain = getDomain(slug);
  const currentIndex = domains.findIndex((item) => item.slug === slug);
  const nextDomain = domains[(currentIndex + 1) % domains.length];

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode, slug]);

  if (!domain) {
    return <div className={`app ${styles.page} nb-dd-page`}><SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="domains" /><main className={`${styles.notFound} nb-dd-not-found`}><h1>DOMAIN NOT FOUND.</h1><Link className="nb-btn nb-btn-primary" href="/domains">← BACK TO DOMAINS</Link></main></div>;
  }

  return (
    <div className={`app ${styles.page} nb-dd-page ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="domains" />
      <main className={`${styles.detail} nb-dd`}>
        <NbSectionDecor corner="tr" color="teal" />
        <Link className="domain-back-link" href="/domains">← All domains</Link>
        <section className={`${styles.detailHero} nb-dd-hero`}>
          <NbReveal variant="stamp" className={`${styles.detailCopy} nb-dd-copy`}>
            <span className={`${styles.eyebrow} nb-dd-eyebrow`}>DOMAIN_{domain.number} / GFG RBU</span>
            <h1>{domain.name}<em>.</em></h1>
            <p>{domain.intro}</p>
            <div className={`${styles.focusList} nb-dd-focus`}>{domain.focus.map((item) => <span className="nb-chip" key={item}>{item}</span>)}</div>
          </NbReveal>
          <NbReveal variant="pop" delay={90} className={`${styles.heroImage} nb-frame nb-dd-hero-img`}>
            <Image src={domain.image} alt={`${domain.name} domain artwork`} fill priority sizes="(max-width: 800px) 100vw, 50vw" />
          </NbReveal>
        </section>
        <section className={`${styles.membersSection} nb-dd-members`}>
          <NbReveal variant="stamp">
            <div className={`${styles.galleryHeading} nb-dd-gallery-head`}>
              <div>
                <span className={`${styles.eyebrow} nb-dd-eyebrow`}>{domain.directoryMembers ? "MEET THE TEAM / " + domain.code : `MEET THE BUILDERS / ${domain.code}`}</span>
                <h2>{domain.directoryMembers ? <>MEET THE <em>{domain.name.toUpperCase()}.</em></> : <>THE PEOPLE <em>BEHIND IT.</em></>}</h2>
              </div>
              <span className="nb-badge nb-chip-yellow">{String(domain.directoryMembers ? domain.directoryMembers.length : domain.members.length).padStart(2, "0")} / MEMBERS</span>
            </div>
          </NbReveal>
          {domain.directoryMembers ? (
            <div className={`${styles.directoryGrid} nb-dd-dir-grid`}>
              {domain.directoryMembers.map((member, index) => (
                <NbReveal key={member.name} delay={Math.min(index * 60, 240)} fill>
                  <article className={`${styles.directoryCard} nb-card nb-dd-dir-card`}>
                    <div className={`${styles.directoryPhoto} nb-dd-dir-photo`}>
                      <span className={`${styles.directoryInitials} nb-dd-initials`} aria-hidden="true">{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                      <span className={`${styles.directoryIndex} nb-dd-idx`}>{String(index + 1).padStart(2, "0")}</span>
                      <span className={`${styles.directoryLevel} nb-dd-lvl`}>{domain.code}</span>
                    </div>
                    <div className={`${styles.directoryInfo} nb-dd-dir-info`}>
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                      <div className={`${styles.directoryFooter} nb-dd-dir-foot`}><span>GFG / RBU</span><span>TEAM {String(index + 1).padStart(2, "0")}</span></div>
                    </div>
                  </article>
                </NbReveal>
              ))}
            </div>
          ) : (
            <div className={`${styles.memberGrid} nb-dd-member-grid`}>
              {domain.members.map((member, index) => (
                <NbReveal key={`${domain.slug}-${member.name}`} delay={Math.min(index * 60, 240)} fill>
                  <article className={`${styles.memberCard} nb-card nb-dd-member-card`}>
                    <div className={`${styles.memberPhoto} nb-dd-member-photo`}>
                      {member.image ? (
                        // Member photos are optional; add them under public/assets/team/.
                        <Image src={member.image} alt={member.name} fill sizes="(max-width: 700px) 100vw, 33vw" />
                      ) : (
                        <span className={`${styles.memberInitials} nb-dd-initials`}>{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                      )}
                      <span className={`${styles.memberIndex} nb-dd-idx`}>0{index + 1}</span>
                      <span className={`${styles.memberLevel} nb-dd-lvl`}>LVL {member.level}</span>
                    </div>
                    <div className={`${styles.memberInfo} nb-dd-member-info`}>
                      <span className={`${styles.memberCourse} nb-dd-course`}>{member.course}</span>
                      <h3>{member.name}</h3>
                      <p className={`${styles.memberRole} nb-dd-role`}>{member.role}</p>
                      <p className={`${styles.memberStack} nb-dd-stack`}>{member.stack}</p>
                      <div className={`${styles.memberStats} nb-dd-stats`}><span>CONTRIBUTIONS</span><strong>{member.contributions}</strong></div>
                    </div>
                  </article>
                </NbReveal>
              ))}
            </div>
          )}
        </section>
        {!domain.directoryMembers && <section className={`${styles.gallerySection} nb-dd-gallery`}>
          <NbReveal variant="stamp">
            <div className={`${styles.galleryHeading} nb-dd-gallery-head`}><div><span className={`${styles.eyebrow} nb-dd-eyebrow`}>A CLOSER LOOK</span><h2>INSIDE THE <em>DOMAIN.</em></h2></div><span className="nb-badge nb-chip-teal">01 — 03 / GALLERY</span></div>
          </NbReveal>
          <div className={`${styles.galleryGrid} nb-dd-gallery-grid`}>
            {domain.gallery.map((item, index) => (
              <NbReveal key={`${domain.slug}-${index}`} delay={Math.min(index * 70, 210)} fill>
                <article className={`${styles.galleryCard} nb-card nb-dd-gallery-card`}>
                  <div className={`${styles.galleryImage} nb-dd-gallery-img`}><Image src={item.image} alt={`${domain.name}: ${item.title}`} fill sizes="(max-width: 700px) 100vw, 33vw" /><span>0{index + 1}</span></div>
                  <h3>{item.title}</h3><p>{item.caption}</p>
                </article>
              </NbReveal>
            ))}
          </div>
        </section>}
        <NbReveal variant="slide">
          <Link className={`${styles.nextDomain} nb-btn nb-btn-primary nb-dd-next`} href={`/domains/${nextDomain.slug}`}><span>NEXT DOMAIN / {nextDomain.number}</span><strong>{nextDomain.name} ↗</strong></Link>
        </NbReveal>
      </main>
      <footer className={styles.footer}><span>GFG // CAMPUS BODY RBU</span><Link href="/domains">EXPLORE ALL DOMAINS ↗</Link><span>© 2026</span></footer>
    </div>
  );
}
