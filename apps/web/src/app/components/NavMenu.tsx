"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import TabNav from "./TabNav";

export default function NavMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const toggleOpen = () => setOpen((prev) => !prev);
  const close = () => setOpen(false);

  const overlay = (
    <>
      <button
        className={`navScrim${open ? " navScrimOpen" : ""}`}
        type="button"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onClick={close}
      />
      <div
        id="app-nav-panel"
        className={`navPanel${open ? " navPanelOpen" : ""}`}
        role="dialog"
        aria-label="メニュー"
        aria-hidden={!open}
      >
        <div className="navPanelInner">
          <div className="navPanelTitle">メニュー</div>
          <TabNav onNavigate={close} />
        </div>
      </div>
    </>
  );

  return (
    <div className="navToggle">
      <button
        className={`navButton${open ? " navButtonActive" : ""}`}
        type="button"
        aria-expanded={open}
        aria-controls="app-nav-panel"
        aria-label={open ? "メニューを閉じる" : "メニューを開く"}
        onClick={toggleOpen}
      >
        <span className="navButtonIcon" aria-hidden="true" />
        <span className="srOnly">メニュー</span>
      </button>
      {mounted ? createPortal(overlay, document.body) : null}
    </div>
  );
}
