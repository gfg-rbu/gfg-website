"use client";

import { useRef, useState, type FormEvent } from "react";
import { NbReveal, NbSectionDecor } from "@/components/nb";
import styles from "./FeedbackSection.module.css";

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
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");

  function openFeedback() {
    setMessage("");
    dialog.current?.showModal();
  }

  function closeFeedback() {
    dialog.current?.close();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !feedback.trim()) {
      setMessage("Please enter your name and feedback.");
      return;
    }
    setMessage("Feedback submission is not configured yet.");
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
          <p className={`${styles.tagline} nb-feedback-tagline`}>Build something<span className={`${styles.cursor} nb-feedback-cursor`} aria-hidden="true" /><br />people remember</p>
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
        <span>MADE BY BUILDERS / FOR BUILDERS</span>
        <span>© 2026 / CHAPTER ACTIVE</span>
      </footer>
      <dialog
        ref={dialog}
        className={`${styles.dialog} nb-feedback-dialog`}
        aria-labelledby="feedback-form-heading"
        onClose={() => trigger.current?.focus()}
      >
        <button type="button" className={`${styles.closeButton} nb-feedback-close`} onClick={closeFeedback} aria-label="Close feedback form">×</button>
        <div className={`${styles.formContent} nb-feedback-form-wrap`}>
          <p className={`${styles.formKicker} nb-feedback-kicker`}>GFG CAMPUS BODY RBU</p>
          <h2 id="feedback-form-heading" className={`${styles.formHeading} nb-feedback-form-heading`}>Help us make it better !</h2>
          <form className={`${styles.form} nb-feedback-form`} onSubmit={handleSubmit}>
            <label>
              YOUR NAME
              <input className="nb-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="BUILDER NAME" autoComplete="name" required maxLength={120} />
            </label>
            <label>
              EMAIL
              <input className="nb-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="EMAIL@COLLEGE.EDU (OPTIONAL)" autoComplete="email" maxLength={254} />
            </label>
            <label className={`${styles.feedbackField} nb-feedback-field`}>
              WHAT SHOULD WE IMPROVE?
              <textarea className="nb-input" value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="SHARE YOUR FEEDBACK" required maxLength={5000} />
            </label>
            <button className={`${styles.submitButton} nb-btn nb-btn-primary nb-feedback-submit`} type="submit">Share your valuable feedback <Arrow /></button>
            {message && <p className={`${styles.message} nb-feedback-message`} role="status">{message}</p>}
          </form>
        </div>
      </dialog>
    </>
  );
}
