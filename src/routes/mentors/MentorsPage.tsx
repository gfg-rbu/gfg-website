"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import SiteNav, { saveSiteTheme, useSiteTheme } from "@/components/site-nav/SiteNav";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { formatMemberName, getMentors, type ApiTeamMember } from "@/lib/api";

const PLACEHOLDER_IMAGE = "/assets/mentors/placeholder.svg";

function MentorPhoto({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  const imageSrc = !failed && src ? src : PLACEHOLDER_IMAGE;

  return (
    <div className="nb-photo-frame">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc}
        alt={alt}
        className="nb-photo-img"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export default function MentorsPage() {
  const lightMode = useSiteTheme();
  const [mentors, setMentors] = useState<ApiTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryToken((current) => current + 1);
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getMentors(controller.signal);
        const list = (data.domains ?? []).flatMap((domain) => domain.members ?? []);
        setMentors(list);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Could not load mentors.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [retryToken]);

  return (
    <div className={`app mentors-page ${lightMode ? "theme-light" : "theme-dark"}`}>
      <SiteNav lightMode={lightMode} onThemeToggle={() => saveSiteTheme(!lightMode)} active="mentors" />
      <main>
        <section className="mentors-catalog" aria-label="Chapter mentors">
          <NbSectionDecor corner="tr" color="yellow" />
          <Link className="domain-back-link" href="/#home">
            <span aria-hidden="true">←</span> Back home
          </Link>

          <NbReveal variant="stamp">
            <header className="mentors-page-title nb-section-head">
              <div className="section-kicker">
                <span>02</span>
                <span>MENTORS</span>
              </div>
              <h1 className="mentors-page-heading">
                <i><span>OUR</span> MENTORS</i>
              </h1>
            </header>
          </NbReveal>

          {loading ? (
            <div className="mentors-grid" role="status" aria-live="polite" aria-busy="true">
              {[0, 1, 2].map((skeleton) => (
                <article className="mentor-card" key={skeleton} aria-hidden="true">
                  <div className="mentor-card-top">
                    <span className="mentor-index">LOADING</span>
                    <span className="mentor-domain">MENTORS</span>
                  </div>
                  <div className="mentor-photo" />
                  <h3 className="mentor-name">Loading mentor…</h3>
                  <p className="mentor-note">Fetching chapter guide details.</p>
                </article>
              ))}
            </div>
          ) : error ? (
            <div className="nb-card" role="alert" style={{ padding: "28px", maxWidth: "560px" }}>
              <p className="mentor-index" style={{ marginBottom: "8px" }}>UNABLE TO LOAD MENTORS</p>
              <p className="mentor-note" style={{ marginBottom: "18px" }}>{error}</p>
              <button type="button" className="nb-btn nb-btn-primary" onClick={handleRetry}>
                RETRY
              </button>
            </div>
          ) : mentors.length === 0 ? (
            <div className="nb-card" role="status" aria-live="polite" style={{ padding: "28px", maxWidth: "560px" }}>
              <p className="mentor-index" style={{ marginBottom: "8px" }}>NO MENTORS YET</p>
              <p className="mentor-note">
                Nothing here yet. Chapter mentors added in the admin panel will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="mentors-grid">
              {mentors.map((mentor, index) => {
                const name = formatMemberName(mentor) || "Chapter Mentor";
                const role = mentor.role?.trim() || "Mentor";
                const key = mentor._id ?? `${name}-${index}`;

                return (
                  <NbReveal key={key} delay={Math.min(index * 60, 300)} fill>
                    <article className="mentor-card">
                      <div className="mentor-card-top">
                        <span className="mentor-index">MENTOR_{String(index + 1).padStart(2, "0")}</span>
                        <span className="mentor-domain">{role}</span>
                      </div>
                      <div className="mentor-photo">
                        <MentorPhoto src={mentor.photo} alt={`${name} portrait`} />
                      </div>
                      <h3 className="mentor-name">{name}</h3>
                      <p className="mentor-note">{mentor.note?.trim() || role}</p>
                      {(mentor.linkedinUrl || mentor.githubUrl) && (
                        <div style={{ display: "flex", gap: "12px", marginTop: "10px", fontSize: "12px" }}>
                          {mentor.githubUrl && (
                            <a href={mentor.githubUrl} target="_blank" rel="noopener noreferrer">
                              GitHub ↗
                            </a>
                          )}
                          {mentor.linkedinUrl && (
                            <a href={mentor.linkedinUrl} target="_blank" rel="noopener noreferrer">
                              LinkedIn ↗
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  </NbReveal>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <footer className="mentors-footer">
        <span>GFG // COLLEGE CHAPTER</span>
        <span>MENTORS / CHAPTER GUIDES</span>
        <span>© 2026 / CHAPTER ACTIVE</span>
      </footer>
    </div>
  );
}
