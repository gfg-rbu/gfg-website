"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import {
  formatMemberName,
  getExecutiveMembers,
  getLeaders,
  getMemberInitials,
  getTeams,
  type ApiTeamMember,
} from "@/lib/api";
import { domains, getDomain } from "./data";
import styles from "./Domains.module.css";

interface MappedTeamMember {
  id: string;
  name: string;
  role: string;
  domainLabel: string;
  photo?: string | null;
  githubUrl?: string;
  linkedinUrl?: string;
}

const DOMAIN_MATCHERS: Record<string, string[]> = {
  technical: ["technical"],
  graphics: ["graphic", "graphics"],
  media: ["media"],
  "public-relations": ["publicity", "public relation", "public relations", "pr"],
  management: ["management"],
};

function MemberAvatar({
  src,
  name,
  initialsClassName,
}: {
  src?: string | null;
  name: string;
  initialsClassName: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className={initialsClassName} aria-hidden="true">
        {getMemberInitials(name)}
      </span>
    );
  }

  return (
    <div className="nb-photo-frame">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="nb-photo-img"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

function mapApiMember(member: ApiTeamMember, domainLabel: string, index: number): MappedTeamMember {
  const name = formatMemberName(member) || "Chapter Member";
  return {
    id: member._id ?? `${domainLabel}-${name}-${index}`,
    name,
    role: member.role?.trim() || "Member",
    domainLabel,
    photo: member.photo,
    githubUrl: member.githubUrl?.trim() || undefined,
    linkedinUrl: member.linkedinUrl?.trim() || undefined,
  };
}

function DomainHeroPhoto({ src, fallbackSrc, alt }: { src?: string; fallbackSrc: string; alt: string }) {
  const [useFallback, setUseFallback] = useState(false);
  const activeSrc = !useFallback && src ? src : fallbackSrc;

  return (
    <Image
      src={activeSrc}
      alt={alt}
      fill
      priority
      sizes="(max-width: 800px) 100vw, 50vw"
      onError={() => {
        if (!useFallback && activeSrc !== fallbackSrc) {
          setUseFallback(true);
        }
      }}
    />
  );
}

export default function DomainDetailPage({ slug }: { slug: string }) {
  const lightMode = useSiteTheme();
  const domain = getDomain(slug);
  const currentIndex = domains.findIndex((item) => item.slug === slug);
  const nextDomain = domains[(currentIndex + 1) % domains.length];

  const usesLiveApi =
    slug === "heads" ||
    slug === "leads" ||
    slug === "executive-members" ||
    slug in DOMAIN_MATCHERS;

  const [liveMembers, setLiveMembers] = useState<MappedTeamMember[]>([]);
  const [loading, setLoading] = useState(usesLiveApi);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryToken((current) => current + 1);
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode, slug]);

  useEffect(() => {
    if (!usesLiveApi) return;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (slug === "heads") {
          const data = await getLeaders(controller.signal);
          const mapped = (data.domains ?? []).flatMap((group) =>
            (group.members ?? []).map((member, index) => mapApiMember(member, group.name.trim(), index)),
          );
          setLiveMembers(mapped);
          return;
        }

        if (slug === "executive-members") {
          const data = await getExecutiveMembers(controller.signal);
          const raw = data as unknown;
          let mapped: MappedTeamMember[] = [];

          if (Array.isArray(raw)) {
            mapped = (raw as ApiTeamMember[]).map((member, index) =>
              mapApiMember(member, domain?.name || "Executive Members", index),
            );
          } else if (raw && typeof raw === "object") {
            const record = raw as Record<string, unknown>;
            if (Array.isArray(record.domains)) {
              mapped = (record.domains as Array<{ name?: string; members?: ApiTeamMember[] }>).flatMap(
                (group) =>
                  (group.members ?? []).map((member, index) =>
                    mapApiMember(member, group.name?.trim() || domain?.name || "Executive Members", index),
                  ),
              );
            } else {
              const list =
                (Array.isArray(record.executiveMembers) ? record.executiveMembers : null) ??
                (Array.isArray(record.members) ? record.members : null) ??
                (Array.isArray(record.data) ? record.data : null) ??
                [];
              mapped = (list as ApiTeamMember[]).map((member, index) =>
                mapApiMember(member, domain?.name || "Executive Members", index),
              );
            }
          }

          setLiveMembers(mapped);
          return;
        }

        const data = await getTeams(undefined, controller.signal);
        const groups = data.domains ?? [];

        if (slug === "leads") {
          const mapped: MappedTeamMember[] = [];
          groups.forEach((group) => {
            const label = group.name.trim();
            (group.members ?? []).forEach((member, index) => {
              if ((member.role ?? "").toLowerCase().includes("lead")) {
                mapped.push(mapApiMember(member, label, index));
              }
            });
          });
          setLiveMembers(mapped);
          return;
        }

        const matchers = DOMAIN_MATCHERS[slug] ?? [slug];
        const matchedGroup = groups.find((group) => {
          const normalized = group.name.trim().toLowerCase();
          return matchers.includes(normalized);
        });

        const mapped = (matchedGroup?.members ?? []).map((member, index) =>
          mapApiMember(member, matchedGroup?.name.trim() || domain?.name || slug, index),
        );
        setLiveMembers(mapped);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Could not load team members.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [slug, usesLiveApi, domain?.name, retryToken]);

  if (!domain) {
    return (
      <div className={`app ${styles.page} nb-dd-page`}>
        <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="domains" />
        <main className={`${styles.notFound} nb-dd-not-found`}>
          <h1>DOMAIN NOT FOUND.</h1>
          <Link className="nb-btn nb-btn-primary" href="/domains">← BACK TO DOMAINS</Link>
        </main>
      </div>
    );
  }

  const effectiveLoading = usesLiveApi && loading;
  const effectiveError = usesLiveApi ? error : null;
  const staticCount = domain.directoryMembers ? domain.directoryMembers.length : domain.members.length;
  const hasFallbackDirectory = Boolean(domain.directoryMembers && domain.directoryMembers.length > 0);
  const memberCount = usesLiveApi
    ? liveMembers.length > 0
      ? liveMembers.length
      : hasFallbackDirectory
        ? staticCount
        : 0
    : staticCount;

  const showHeroImage = Boolean(domain.groupPhoto);

  return (
    <div className={`app ${styles.page} nb-dd-page ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="domains" />
      <main className={`${styles.detail} nb-dd`}>
        <NbSectionDecor corner="tr" color="teal" />
        <Link className="domain-back-link" href="/domains">← All domains</Link>
        <section className={`${styles.detailHero} ${!showHeroImage ? styles.detailHeroSingle : ""} nb-dd-hero`}>
          <NbReveal variant="stamp" className={`${styles.detailCopy} nb-dd-copy`}>
            <span className={`${styles.eyebrow} nb-dd-eyebrow`}>DOMAIN_{domain.number} / GFG RBU</span>
            <h1>{domain.name}<em>.</em></h1>
            {domain.intro && <p>{domain.intro}</p>}
            <div className={`${styles.focusList} nb-dd-focus`}>
              {domain.focus.map((item) => (
                <span className="nb-chip" key={item}>{item}</span>
              ))}
            </div>
          </NbReveal>
          {showHeroImage && (
            <NbReveal
              variant="pop"
              delay={90}
              className={`${styles.heroImage} nb-frame nb-dd-hero-img`}
              style={domain.groupPhotoAspect ? { aspectRatio: domain.groupPhotoAspect } : undefined}
            >
              <DomainHeroPhoto
                src={domain.groupPhoto}
                fallbackSrc={domain.image}
                alt={`${domain.name} domain group photo`}
              />
            </NbReveal>
          )}
        </section>

        <section className={`${styles.membersSection} nb-dd-members`}>
          <NbReveal variant="stamp">
            <div className={`${styles.galleryHeading} nb-dd-gallery-head`}>
              <div>
                <span className={`${styles.eyebrow} nb-dd-eyebrow`}>
                  {domain.directoryMembers ? `MEET THE TEAM / ${domain.code}` : `MEET THE BUILDERS / ${domain.code}`}
                </span>
                <h2>
                  {domain.directoryMembers ? (
                    <>MEET THE <em>{domain.name.toUpperCase()}.</em></>
                  ) : (
                    <>THE PEOPLE <em>BEHIND IT.</em></>
                  )}
                </h2>
              </div>
              <span className="nb-badge nb-chip-yellow">
                {effectiveLoading ? "LOADING" : `${String(memberCount).padStart(2, "0")} / MEMBERS`}
              </span>
            </div>
          </NbReveal>

          {usesLiveApi ? (
            effectiveLoading ? (
              <div className={`${styles.directoryGrid} nb-dd-dir-grid`} role="status" aria-live="polite" aria-busy="true">
                {[0, 1, 2].map((skeleton) => (
                  <article className={`${styles.directoryCard} nb-card nb-dd-dir-card`} key={skeleton} aria-hidden="true">
                    <div className={`${styles.directoryPhoto} nb-dd-dir-photo`}>
                      <span className={`${styles.directoryInitials} nb-dd-initials`}>··</span>
                      <span className={`${styles.directoryIndex} nb-dd-idx`}>{String(skeleton + 1).padStart(2, "0")}</span>
                      <span className={`${styles.directoryLevel} nb-dd-lvl`}>{domain.code}</span>
                    </div>
                    <div className={`${styles.directoryInfo} nb-dd-dir-info`}>
                      <h3>Loading member…</h3>
                      <p>Fetching from chapter directory</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : effectiveError ? (
              <div className="nb-card" role="alert" style={{ padding: "28px", maxWidth: "560px" }}>
                <p className={`${styles.eyebrow} nb-dd-eyebrow`} style={{ marginBottom: "8px" }}>UNABLE TO LOAD TEAM</p>
                <p style={{ marginBottom: "18px" }}>{effectiveError}</p>
                <button type="button" className="nb-btn nb-btn-primary" onClick={handleRetry}>
                  RETRY
                </button>
              </div>
            ) : liveMembers.length === 0 && hasFallbackDirectory ? (
              <div className={`${styles.directoryGrid} nb-dd-dir-grid`}>
                {(domain.directoryMembers ?? []).map((member, index) => (
                  <NbReveal key={member.name} delay={Math.min(index * 60, 240)} fill>
                    <article className={`${styles.directoryCard} nb-card nb-dd-dir-card`}>
                      <div className={`${styles.directoryPhoto} nb-dd-dir-photo`}>
                        <span className={`${styles.directoryInitials} nb-dd-initials`} aria-hidden="true">
                          {getMemberInitials(member.name)}
                        </span>
                        <span className={`${styles.directoryIndex} nb-dd-idx`}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={`${styles.directoryLevel} nb-dd-lvl`}>{domain.code}</span>
                      </div>
                      <div className={`${styles.directoryInfo} nb-dd-dir-info`}>
                        <h3>{member.name}</h3>
                        <p>{member.role}</p>
                        <div className={`${styles.directoryFooter} nb-dd-dir-foot`}>
                          <span>GFG / RBU</span>
                          <span>TEAM {String(index + 1).padStart(2, "0")}</span>
                        </div>
                      </div>
                    </article>
                  </NbReveal>
                ))}
              </div>
            ) : liveMembers.length === 0 ? (
              <div className="nb-card" role="status" aria-live="polite" style={{ padding: "28px", maxWidth: "560px" }}>
                <p className={`${styles.eyebrow} nb-dd-eyebrow`} style={{ marginBottom: "8px" }}>NO MEMBERS YET</p>
                <p>Nothing here yet for {domain.name}. Check back once members are added.</p>
              </div>
            ) : (
              <div className={`${styles.directoryGrid} nb-dd-dir-grid`}>
                {liveMembers.map((member, index) => (
                  <NbReveal key={member.id} delay={Math.min(index * 60, 240)} fill>
                    <article className={`${styles.directoryCard} nb-card nb-dd-dir-card`}>
                      <div className={`${styles.directoryPhoto} nb-dd-dir-photo`}>
                        <MemberAvatar
                          src={member.photo}
                          name={member.name}
                          initialsClassName={`${styles.directoryInitials} nb-dd-initials`}
                        />
                        <span className={`${styles.directoryIndex} nb-dd-idx`}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={`${styles.directoryLevel} nb-dd-lvl`}>{domain.code}</span>
                      </div>
                      <div className={`${styles.directoryInfo} nb-dd-dir-info`}>
                        <h3>{member.name}</h3>
                        <p>{member.role}{slug === "leads" ? ` · ${member.domainLabel}` : ""}</p>
                        <div className={`${styles.directoryFooter} nb-dd-dir-foot`}>
                          <span>
                            {member.githubUrl ? (
                              <a href={member.githubUrl} target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
                            ) : (
                              "GFG / RBU"
                            )}
                          </span>
                          <span>
                            {member.linkedinUrl ? (
                              <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>
                            ) : (
                              `TEAM ${String(index + 1).padStart(2, "0")}`
                            )}
                          </span>
                        </div>
                      </div>
                    </article>
                  </NbReveal>
                ))}
              </div>
            )
          ) : (
            <div className={`${styles.directoryGrid} nb-dd-dir-grid`}>
              {(domain.directoryMembers ?? []).map((member, index) => (
                <NbReveal key={member.name} delay={Math.min(index * 60, 240)} fill>
                  <article className={`${styles.directoryCard} nb-card nb-dd-dir-card`}>
                    <div className={`${styles.directoryPhoto} nb-dd-dir-photo`}>
                      <span className={`${styles.directoryInitials} nb-dd-initials`} aria-hidden="true">
                        {getMemberInitials(member.name)}
                      </span>
                      <span className={`${styles.directoryIndex} nb-dd-idx`}>{String(index + 1).padStart(2, "0")}</span>
                      <span className={`${styles.directoryLevel} nb-dd-lvl`}>{domain.code}</span>
                    </div>
                    <div className={`${styles.directoryInfo} nb-dd-dir-info`}>
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                      <div className={`${styles.directoryFooter} nb-dd-dir-foot`}>
                        <span>GFG / RBU</span>
                        <span>TEAM {String(index + 1).padStart(2, "0")}</span>
                      </div>
                    </div>
                  </article>
                </NbReveal>
              ))}
            </div>
          )}
        </section>

        <NbReveal variant="slide">
          <Link className={`${styles.nextDomain} nb-btn nb-btn-primary nb-dd-next`} href={`/domains/${nextDomain.slug}`}>
            <span>NEXT DOMAIN / {nextDomain.number}</span>
            <strong>{nextDomain.name} ↗</strong>
          </Link>
        </NbReveal>
      </main>
      <footer className={styles.footer}>
        <span>GFG // CAMPUS BODY RBU</span>
        <Link href="/domains">EXPLORE ALL DOMAINS ↗</Link>
        <span>© 2026</span>
      </footer>
    </div>
  );
}
