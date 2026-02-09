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
        text: `バックアップを作成しました。${keyCount}件を書き出しました。`,
      });
    } catch {
      setExportStatus({
        tone: "error",
        text: "バックアップに失敗しました。ローカルストレージが利用できません。",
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
        error: "先にバックアップファイルを選択してください。",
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
        error: "このファイルを読み込めませんでした。",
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
        text: `復元が完了しました。${result.restoredKeys.length}件を復元しました。`,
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
        text: `この端末から${cleared}件を削除しました。`,
      });
      setConfirmClear(false);
    } catch {
      setClearStatus({
        tone: "error",
        text: "ローカルデータを削除できませんでした。",
      });
    }
  };

  const isValidBackup = validation.status === "valid";

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <span className={styles.kicker}>設定</span>
        <h1>バックアップと復元</h1>
        <p className={styles.subcopy}>
          この端末のローカルデータをJSONで書き出し、必要に応じて復元できます。
          クラウド保存分は含まれません。
        </p>
      </section>

      <section className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>書き出し</h2>
            <p className={styles.cardCopy}>
              現在のローカルデータをバックアップとして保存します。
            </p>
          </div>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleExport}
          >
            バックアップをダウンロード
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
            <h2 className={styles.cardTitle}>復元</h2>
            <p className={styles.cardCopy}>
              バックアップファイルから復元します。現在のローカルデータは上書きされます。
            </p>
          </div>
          <label className={styles.label} htmlFor="backup-file">
            バックアップファイル
          </label>
          <input
            id="backup-file"
            type="file"
            accept="application/json"
            className={styles.fileInput}
            onChange={handleFileChange}
          />
          {selectedFile ? (
            <p className={styles.fileMeta}>選択中: {selectedFile.name}</p>
          ) : null}
          <div className={styles.buttonRow}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={handleValidate}
              disabled={!selectedFile || validation.status === "validating"}
            >
              {validation.status === "validating" ? "検証中..." : "検証する"}
            </button>
          </div>
          {validation.status === "invalid" ? (
            <p className={styles.error} role="alert">
              {validation.error}
            </p>
          ) : null}
          {validation.status === "valid" ? (
            <div className={styles.summary} role="status">
              <p className={styles.summaryTitle}>バックアップを確認しました。</p>
              <p className={styles.summaryMeta}>
                {validation.summary.keyCount}件、書き出し日時:{" "}
                {validation.summary.exportedAt}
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
            <span>このバックアップで既存のローカルデータを置き換える</span>
          </label>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleRestore}
            disabled={!isValidBackup || !confirmRestore}
          >
            バックアップを復元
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
            <h2 className={styles.cardTitle}>危険ゾーン</h2>
            <p className={styles.cardCopy}>
              この端末のLifeDraftローカルデータをすべて削除します。元に戻せません。
            </p>
          </div>
          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={confirmClear}
              onChange={(event) => setConfirmClear(event.target.checked)}
            />
            <span>ローカルデータが削除されることを理解しました。</span>
          </label>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonDanger}`}
            onClick={handleClear}
            disabled={!confirmClear}
          >
            ローカルデータを削除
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
