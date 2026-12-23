"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { formatMemberName, getMentors, type ApiTeamMember } from "@/lib/api";

const PLACEHOLDER_IMAGE = "/assets/mentors/placeholder.svg";

function getSafeExternalUrl(raw?: string | null): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function MentorPhoto({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = getSafeExternalUrl(src);
  const imageSrc = !failed && safeSrc ? safeSrc : PLACEHOLDER_IMAGE;

  return (
    <div className="nb-photo-frame">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc}
        alt={alt}
        className="nb-photo-img"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export default function MentorsSection({ standalone = false }: { standalone?: boolean }) {
  const [mentors, setMentors] = useState<ApiTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryToken((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getMentors(controller.signal);
        const list = Array.isArray(data?.domains)
          ? data.domains.flatMap((domain) =>
              Array.isArray(domain?.members) ? domain.members : [],
            )
          : [];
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

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section className="mentors-catalog" aria-labelledby="mentors-heading">
      <NbSectionDecor corner="tr" color="yellow" />

      {standalone && (
        <Link className="domain-back-link" href="/#home">
          ← Back home
        </Link>
      )}

      <NbReveal variant="stamp">
        <header className="mentors-page-title nb-section-head">
          <div className="section-kicker">
            <span>02</span>
            <span>MENTORS</span>
          </div>
          <div className="mentors-page-heading-wrap">
            <HeadingTag id="mentors-heading" className="mentors-page-heading">
              Meet Our{" "}
              <i>
                <span>Mentors</span>
              </i>
            </HeadingTag>
            <p className="mentors-intro">
              Experienced engineers, educators, and alumni guiding the GFG RBU
              community through technical growth, projects, and career readiness.
            </p>
            {!standalone && (
              <Link className="mentors-view-all" href="/mentors">
                View full mentors page →
              </Link>
            )}
          </div>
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
              <p className="mentor-note">Fetching chapter mentor details.</p>
            </article>
          ))}
        </div>
      ) : error ? (
        <div className="nb-card" role="alert" style={{ padding: "28px", maxWidth: "560px" }}>
          <p className="mentor-index" style={{ marginBottom: "8px" }}>
            UNABLE TO LOAD MENTORS
          </p>
          <p className="mentor-note" style={{ marginBottom: "18px" }}>
            {error}
          </p>
          <button type="button" className="nb-btn nb-btn-primary" onClick={handleRetry}>
            RETRY
          </button>
        </div>
      ) : mentors.length === 0 ? (
        <div className="nb-card" role="status" aria-live="polite" style={{ padding: "28px", maxWidth: "560px" }}>
          <p className="mentor-index" style={{ marginBottom: "8px" }}>
            NO MENTORS YET
          </p>
          <p className="mentor-note">
            Mentor profiles will appear here as soon as they are published by the chapter team.
          </p>
        </div>
      ) : (
        <div className="mentors-grid">
          {mentors.map((mentor, index) => {
            const name = formatMemberName(mentor) || "Chapter Mentor";
            const role = mentor.role?.trim() || "";
            const note = mentor.note?.trim() || "";
            const githubUrl = getSafeExternalUrl(mentor.githubUrl);
            const linkedinUrl = getSafeExternalUrl(mentor.linkedinUrl);
            const key = mentor._id ?? `${name}-${index}`;

            return (
              <NbReveal key={key} delay={Math.min(index * 60, 300)} fill>
                <article className="mentor-card">
                  <div className="mentor-card-top">
                    <span className="mentor-index">
                      MENTOR_{String(index + 1).padStart(2, "0")}
                    </span>
                    {role && <span className="mentor-domain">{role}</span>}
                  </div>
                  <div className="mentor-photo">
                    <MentorPhoto
                      key={mentor.photo ?? "placeholder"}
                      src={mentor.photo}
                      alt={`${name} portrait`}
                    />
                  </div>
                  <h3 className="mentor-name">{name}</h3>
                  {note && <p className="mentor-note">{note}</p>}
                  {(githubUrl || linkedinUrl) && (
                    <div className="mentor-socials">
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mentor-social-link"
                          aria-label={`${name} on GitHub`}
                        >
                          GitHub ↗
                        </a>
                      )}
                      {linkedinUrl && (
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mentor-social-link"
                          aria-label={`${name} on LinkedIn`}
                        >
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
  );
}
