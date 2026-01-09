"use client";

import { useState, type ChangeEvent } from "react";
import { MAX_INBOX_CHARACTERS, validateInboxInput } from "@/lib/inbox";
import styles from "./page.module.css";

export default function TodayPage() {
  const [content, setContent] = useState("");
  const [touched, setTouched] = useState(false);

  const validation = validateInboxInput(content);
  const errorMessage = validation.valid ? null : validation.error;
  const showError =
    Boolean(errorMessage) && (touched || content.length > MAX_INBOX_CHARACTERS);
  const helperId = "inbox-helper";
  const errorId = "inbox-error";
  const describedBy = showError ? `${helperId} ${errorId}` : helperId;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (!touched) {
      setTouched(true);
    }
    setContent(event.target.value);
  };

  return (
    <main>
      <section className={styles.container}>
        <header className={styles.header}>
          <span className={styles.kicker}>Today</span>
          <h1>Clear your head in one pass.</h1>
          <p className={styles.subcopy}>
            Drop fragments into your inbox to start the day. Everything stays on
            this device.
          </p>
          <div className={styles.meta}>
            <span className={styles.metaItem}>Local-only</span>
            <span className={styles.metaItem}>No login</span>
            <span className={styles.metaItem}>No sync</span>
          </div>
        </header>
        <div className={styles.card}>
          <label className={styles.label} htmlFor="inbox">
            Inbox quick add
          </label>
          <textarea
            id="inbox"
            name="inbox"
            className={styles.textarea}
            rows={6}
            value={content}
            onChange={handleChange}
            aria-describedby={describedBy}
            aria-invalid={showError}
            placeholder={"Example: seminar prep\nLow cash\n9am shift"}
          />
          <div className={styles.helper} id={helperId}>
            One item per line. Optional tags: #due tomorrow / #important / #15min.
          </div>
          <div className={styles.count}>
            {content.length}/{MAX_INBOX_CHARACTERS}
          </div>
          {showError ? (
            <div className={styles.error} id={errorId} role="alert">
              {errorMessage}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
