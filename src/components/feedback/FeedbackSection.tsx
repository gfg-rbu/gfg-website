"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import { submitContact } from "@/lib/api";
import styles from "./FeedbackSection.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.instagramIcon}>
      <defs>
        <linearGradient id="feedback-instagram-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#f9ce34" />
          <stop offset=".45" stopColor="#ee2a7b" />
          <stop offset="1" stopColor="#a62bc2" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.7" r="1" className={styles.instagramDot} />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.linkedinIcon}>
      <rect width="24" height="24" rx="3" fill="#0a66c2" />
      <path fill="#fff" d="M6 9h3v10H6zM7.5 5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM11 9h3v1.4c.6-1 1.7-1.7 3.2-1.7 2.6 0 3.8 1.6 3.8 4.6V19h-3v-5.1c0-1.5-.4-2.4-1.8-2.4s-2.2.9-2.2 2.4V19h-3z" />
    </svg>
  );
}

export default function FeedbackSection() {
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const openFeedback = useCallback(() => {
    setStatus(null);
    setIsOpen(true);
  }, []);

  const closeFeedback = useCallback(() => {
    setIsOpen(false);
    trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = dialog.current;
    const focusFirst = () => {
      const firstInput = panel?.querySelector<HTMLElement>(
        "input:not([tabindex='-1']):not([disabled]), textarea:not([disabled]), button:not([disabled])",
      );
      (firstInput ?? panel)?.focus();
    };
    const frame = requestAnimationFrame(focusFirst);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeFeedback();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([tabindex='-1']):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeFeedback]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    // Silent honeypot guard against basic bots.
    if (honeypot.trim()) {
      setStatus({ kind: "success", text: "Thanks! Your message has been received." });
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !trimmedEmail || !trimmedTitle || !trimmedDescription) {
      setStatus({ kind: "error", text: "Please fill in your name, email, subject, and message." });
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus({ kind: "error", text: "Please enter a valid email address." });
      return;
    }

    if (trimmedDescription.length > 5000) {
      setStatus({ kind: "error", text: "Please keep your message under 5,000 characters." });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await submitContact({
        name: trimmedName,
        email: trimmedEmail,
        title: trimmedTitle,
        description: trimmedDescription,
      });
      setStatus({
        kind: "success",
        text: response?.message || "Thanks! Your feedback has been sent to the chapter.",
      });
      setName("");
      setEmail("");
      setTitle("");
      setDescription("");
    } catch (err) {
      setStatus({
        kind: "error",
        text: err instanceof Error ? err.message : "Could not send your feedback. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className={`${styles.section} nb-feedback`} aria-labelledby="feedback-heading">
        <NbSectionDecor corner="br" color="teal" />
        <NbReveal variant="stamp">
          <h2 id="feedback-heading" className={`${styles.heading} nb-feedback-heading`}>
            <span>CONNECT</span><i aria-hidden="true">•</i>
            <span className={`${styles.create} nb-feedback-create`}>
              CREATE
              <span className={`${styles.progress} nb-feedback-progress`} aria-hidden="true">
                {Array.from({ length: 10 }, (_, index) => <span key={index} className={index < 6 ? `${styles.filled} nb-filled` : undefined} />)}
              </span>
            </span>
            <i aria-hidden="true">•</i><span>CONTRIBUTE</span>
          </h2>
        </NbReveal>
        <NbReveal variant="slide" delay={100} className={`${styles.action} nb-feedback-action`}>
          <nav className={`${styles.follow} nb-card nb-feedback-follow`} aria-label="Follow us">
            <span className={`${styles.followHeading} nb-feedback-follow-head`}>FOLLOW US</span>
            <a href="https://www.instagram.com/gfg_campusbody_rbu?bqrl=eTVzZ3NqcXZjeWlr" target="_blank" rel="noopener noreferrer">
              <InstagramIcon /> <span>@gfg_campusbody_rbu</span>
            </a>
            <a href="https://www.linkedin.com/company/geeksforgeeks-rcoem-chapter/" target="_blank" rel="noopener noreferrer">
              <LinkedInIcon /> <span>geeksforgeeks-rcoem-chapter</span>
            </a>
          </nav>
          <button ref={trigger} type="button" className={`${styles.openButton} nb-btn nb-btn-primary nb-feedback-open`} onClick={openFeedback}>SEND FEEDBACK <Arrow /></button>
        </NbReveal>
      </section>
      <footer className={styles.footer}>
        <span>GFG COLLEGE CHAPTER</span>
        <span>© 2026 / CHAPTER ACTIVE</span>
      </footer>
      {isOpen &&
        createPortal(
          <div
            className={`${styles.backdrop} nb-feedback-backdrop`}
            onClick={closeFeedback}
          >
            <div
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-form-heading"
              tabIndex={-1}
              className={`${styles.dialog} nb-feedback-dialog`}
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" className={`${styles.closeButton} nb-feedback-close`} onClick={closeFeedback} aria-label="Close feedback form">×</button>
              <div className={`${styles.formContent} nb-feedback-form-wrap`}>
                <p className={`${styles.formKicker} nb-feedback-kicker`}>GFG CAMPUS BODY RBU</p>
                <h2 id="feedback-form-heading" className={`${styles.formHeading} nb-feedback-form-heading`}>Help us make it better !</h2>
                <form className={`${styles.form} nb-feedback-form`} onSubmit={handleSubmit} noValidate>
                  <div style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }} aria-hidden="true">
                    <label htmlFor="feedback-website">Website</label>
                    <input
                      id="feedback-website"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(event) => setHoneypot(event.target.value)}
                    />
                  </div>
                  <label htmlFor="feedback-name">
                    YOUR NAME
                    <input
                      id="feedback-name"
                      name="name"
                      className="nb-input"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="BUILDER NAME"
                      autoComplete="name"
                      required
                      maxLength={120}
                      disabled={submitting}
                    />
                  </label>
                  <label htmlFor="feedback-email">
                    EMAIL
                    <input
                      id="feedback-email"
                      name="email"
                      className="nb-input"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="EMAIL@COLLEGE.EDU"
                      autoComplete="email"
                      required
                      maxLength={254}
                      disabled={submitting}
                    />
                  </label>
                  <label htmlFor="feedback-title" className={`${styles.feedbackField} nb-feedback-field`}>
                    SUBJECT / TITLE
                    <input
                      id="feedback-title"
                      name="title"
                      className="nb-input"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="SHORT SUMMARY"
                      required
                      maxLength={160}
                      disabled={submitting}
                    />
                  </label>
                  <label htmlFor="feedback-description" className={`${styles.feedbackField} nb-feedback-field`}>
                    WHAT SHOULD WE IMPROVE?
                    <textarea
                      id="feedback-description"
                      name="description"
                      className="nb-input"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="SHARE YOUR FEEDBACK"
                      required
                      maxLength={5000}
                      disabled={submitting}
                    />
                  </label>
                  <button
                    className={`${styles.submitButton} nb-btn nb-btn-primary nb-feedback-submit`}
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "Sending feedback…" : "Share your valuable feedback"} <Arrow />
                  </button>
                  {status && (
                    <p
                      className={`${styles.message} nb-feedback-message`}
                      role={status.kind === "error" ? "alert" : "status"}
                      aria-live={status.kind === "error" ? "assertive" : "polite"}
                    >
                      {status.text}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
