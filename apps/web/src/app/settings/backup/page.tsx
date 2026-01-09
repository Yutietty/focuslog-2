"use client";

import { useState, type ChangeEvent } from "react";
import {
  clearData,
  exportData,
  importData,
  validateImport,
  type ImportSummary,
} from "@/lib/backup";
import styles from "./page.module.css";

type ValidationState =
  | { status: "idle" }
  | { status: "validating" }
  | { status: "invalid"; error: string }
  | { status: "valid"; summary: ImportSummary; rawText: string };

type StatusMessage = {
  tone: "success" | "error";
  text: string;
};

export default function BackupPage() {
  const [exportStatus, setExportStatus] = useState<StatusMessage | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<ValidationState>({
    status: "idle",
  });
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState<StatusMessage | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearStatus, setClearStatus] = useState<StatusMessage | null>(null);

  const handleExport = () => {
    try {
      const backup = exportData();
      const payload = JSON.stringify(backup, null, 2);
      const timestamp = backup.exportedAt.replace(/[:.]/g, "-");
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lifedraft-backup-${timestamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      const keyCount = Object.keys(backup.payload.localStorage).length;
      setExportStatus({
        tone: "success",
        text: `Backup ready. ${keyCount} entries exported.`,
      });
    } catch {
      setExportStatus({
        tone: "error",
        text: "Backup failed. Local storage is unavailable.",
      });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setValidation({ status: "idle" });
    setConfirmRestore(false);
    setRestoreStatus(null);
  };

  const handleValidate = async () => {
    if (!selectedFile) {
      setValidation({
        status: "invalid",
        error: "Choose a backup file first.",
      });
      return;
    }

    setValidation({ status: "validating" });
    setConfirmRestore(false);
    setRestoreStatus(null);

    try {
      const rawText = await selectedFile.text();
      const result = validateImport(rawText);
      if (result.ok) {
        setValidation({ status: "valid", summary: result.summary, rawText });
      } else {
        setValidation({ status: "invalid", error: result.error });
      }
    } catch {
      setValidation({
        status: "invalid",
        error: "Could not read this file.",
      });
    }
  };

  const handleRestore = () => {
    if (validation.status !== "valid") {
      return;
    }

    const result = importData(validation.rawText);
    if (result.ok) {
      setRestoreStatus({
        tone: "success",
        text: `Restore complete. ${result.restoredKeys.length} entries restored.`,
      });
      setConfirmRestore(false);
    } else {
      setRestoreStatus({ tone: "error", text: result.error });
    }
  };

  const handleClear = () => {
    try {
      const cleared = clearData();
      setClearStatus({
        tone: "success",
        text: `Cleared ${cleared} entries from this device.`,
      });
      setConfirmClear(false);
    } catch {
      setClearStatus({
        tone: "error",
        text: "Unable to clear local data.",
      });
    }
  };

  const isValidBackup = validation.status === "valid";

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <span className={styles.kicker}>Settings</span>
        <h1>Backup & Restore</h1>
        <p className={styles.subcopy}>
          Export your local LifeDraft data as JSON, or restore a previous backup.
          Everything stays on this device.
        </p>
      </section>

      <section className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Export</h2>
            <p className={styles.cardCopy}>
              Download a snapshot of your local data for safekeeping.
            </p>
          </div>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleExport}
          >
            Download backup
          </button>
          {exportStatus ? (
            <p
              className={
                exportStatus.tone === "error" ? styles.error : styles.status
              }
              role={exportStatus.tone === "error" ? "alert" : "status"}
            >
              {exportStatus.text}
            </p>
          ) : null}
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Import</h2>
            <p className={styles.cardCopy}>
              Restore from a LifeDraft backup file. This will overwrite current
              local data.
            </p>
          </div>
          <label className={styles.label} htmlFor="backup-file">
            Backup file
          </label>
          <input
            id="backup-file"
            type="file"
            accept="application/json"
            className={styles.fileInput}
            onChange={handleFileChange}
          />
          {selectedFile ? (
            <p className={styles.fileMeta}>Selected: {selectedFile.name}</p>
          ) : null}
          <div className={styles.buttonRow}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={handleValidate}
              disabled={!selectedFile || validation.status === "validating"}
            >
              {validation.status === "validating" ? "Validating..." : "Validate"}
            </button>
          </div>
          {validation.status === "invalid" ? (
            <p className={styles.error} role="alert">
              {validation.error}
            </p>
          ) : null}
          {validation.status === "valid" ? (
            <div className={styles.summary} role="status">
              <p className={styles.summaryTitle}>Backup verified.</p>
              <p className={styles.summaryMeta}>
                {validation.summary.keyCount} entries, exported at{" "}
                {validation.summary.exportedAt}.
              </p>
            </div>
          ) : null}
          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={confirmRestore}
              onChange={(event) => setConfirmRestore(event.target.checked)}
              disabled={!isValidBackup}
            />
            <span>
              Replace existing LifeDraft data with this backup.
            </span>
          </label>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleRestore}
            disabled={!isValidBackup || !confirmRestore}
          >
            Restore backup
          </button>
          {restoreStatus ? (
            <p
              className={
                restoreStatus.tone === "error" ? styles.error : styles.status
              }
              role={restoreStatus.tone === "error" ? "alert" : "status"}
            >
              {restoreStatus.text}
            </p>
          ) : null}
        </div>
      </section>

      <section className={styles.dangerZone}>
        <div className={styles.cardDanger}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Danger zone</h2>
            <p className={styles.cardCopy}>
              Clear all local LifeDraft data from this device. This cannot be
              undone.
            </p>
          </div>
          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={confirmClear}
              onChange={(event) => setConfirmClear(event.target.checked)}
            />
            <span>I understand this will delete my local data.</span>
          </label>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonDanger}`}
            onClick={handleClear}
            disabled={!confirmClear}
          >
            Clear local data
          </button>
          {clearStatus ? (
            <p
              className={
                clearStatus.tone === "error" ? styles.error : styles.status
              }
              role={clearStatus.tone === "error" ? "alert" : "status"}
            >
              {clearStatus.text}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}
