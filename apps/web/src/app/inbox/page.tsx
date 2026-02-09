"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  MAX_INBOX_CHARACTERS,
  MAX_INBOX_FILE_BYTES,
  validateInboxFiles,
  validateInboxInput,
} from "@/lib/inbox";
import { getSupabaseClient } from "@/lib/supabase/client";
import styles from "./page.module.css";

type StatusMessage = {
  tone: "success" | "error";
  text: string;
};

type UploadedAttachment = {
  bucket: string;
  path: string;
  fileName: string;
  contentType: string | null;
  size: number;
};

export default function InboxPage() {
  const [content, setContent] = useState("");
  const [touched, setTouched] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const supabase = getSupabaseClient();

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthChecked(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setAuthChecked(true);
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const validation = validateInboxInput(content);
  const fileValidation = validateInboxFiles(files);
  const errorMessage = validation.valid ? null : validation.error;
  const fileError = fileValidation.valid ? null : fileValidation.error;
  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const showError =
    Boolean(errorMessage) && (touched || content.length > MAX_INBOX_CHARACTERS);
  const helperId = "inbox-helper";
  const errorId = "inbox-error";
  const describedBy = showError ? `${helperId} ${errorId}` : helperId;
  const maxFileMb = Math.floor(MAX_INBOX_FILE_BYTES / (1024 * 1024));

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (!touched) {
      setTouched(true);
    }
    setContent(event.target.value);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFiles = Array.from(event.target.files ?? []);
    setFiles(nextFiles);
  };

  const handleClearFiles = () => {
    setFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    setStatus(null);

    if (!supabase) {
      setStatus({
        tone: "error",
        text: "Supabaseの設定が見つかりません。環境変数を確認してください。",
      });
      return;
    }

    if (!session?.user) {
      setStatus({
        tone: "error",
        text: "保存にはログインが必要です。",
      });
      return;
    }

    if (!validation.valid) {
      setStatus({ tone: "error", text: validation.error });
      return;
    }

    if (!fileValidation.valid) {
      setStatus({ tone: "error", text: fileValidation.error });
      return;
    }

    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET;
    if (files.length > 0 && !bucket) {
      setStatus({
        tone: "error",
        text: "ストレージの設定が不足しています。",
      });
      return;
    }

    const trimmedContent = content.trim();
    const entries = files.length > 0 ? [trimmedContent] : lines;
    if (entries.length === 0 || entries[0].length === 0) {
      setStatus({ tone: "error", text: "入力が空です。" });
      return;
    }

    setIsSaving(true);

    const uploadResults: UploadedAttachment[] = [];

    try {
      if (files.length > 0 && bucket) {
        for (const file of files) {
          const rawName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
          const safeName = rawName.length > 0 ? rawName : "attachment";
          const path = `${session.user.id}/${crypto.randomUUID()}-${safeName}`;
          const { error } = await supabase.storage.from(bucket).upload(path, file, {
            contentType: file.type || "application/octet-stream",
          });
          if (error) {
            throw new Error("upload_failed");
          }
          uploadResults.push({
            bucket,
            path,
            fileName: file.name,
            contentType: file.type || null,
            size: file.size,
          });
        }
      }

      const payload = entries.map((entry) => ({
        user_id: session.user.id,
        content: entry,
        attachments: uploadResults,
      }));

      const { error } = await supabase.from("inbox_items").insert(payload);
      if (error) {
        if (uploadResults.length > 0 && bucket) {
          await supabase.storage
            .from(bucket)
            .remove(uploadResults.map((item) => item.path));
        }
        throw new Error("insert_failed");
      }

      setContent("");
      setTouched(false);
      handleClearFiles();
      setStatus({
        tone: "success",
        text: `${payload.length}件を保存しました。`,
      });
    } catch {
      setStatus({
        tone: "error",
        text: "保存に失敗しました。もう一度お試しください。",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main>
      <section className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.kicker}>受信箱</span>
            <h1>思いつきを受信箱にまとめる。</h1>
            <p className={styles.subcopy}>
              書き出した内容はクラウドに保存されます。まずは思ったままに入力して、
              あとから整理しましょう。
            </p>
            <div className={styles.meta}>
              <span className={styles.metaItem}>クラウド保存</span>
              <span className={styles.metaItem}>ログイン必須</span>
              <span className={styles.metaItem}>タグで振り分け</span>
            </div>
          </div>
          <div className={styles.hero}>
            <Image
              src="/images/inbox-hero.jpg"
              alt=""
              fill
              sizes="(min-width: 900px) 35vw, 100vw"
              className={styles.heroImage}
            />
          </div>
        </header>
        <div className={styles.card}>
          <label className={styles.label} htmlFor="inbox">
            メモを追加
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
            placeholder={"例: セミナーの準備\n現金が少ない\n9時のシフト"}
          />
          <div className={styles.helper} id={helperId}>
            1行に1件。必要なら #今日 / #案件 / #1分 / #15分 / #集中 を付けます。
          </div>
          <div className={styles.count}>
            {content.length}/{MAX_INBOX_CHARACTERS}
          </div>
          {showError ? (
            <div className={styles.error} id={errorId} role="alert">
              {errorMessage}
            </div>
          ) : null}

          <div className={styles.fileSection}>
            <div className={styles.fileHeader}>
              <label className={styles.label} htmlFor="attachments">
                添付ファイル
              </label>
              {files.length > 0 ? (
                <button
                  className={styles.clearButton}
                  type="button"
                  onClick={handleClearFiles}
                >
                  クリア
                </button>
              ) : null}
            </div>
            <input
              id="attachments"
              ref={fileInputRef}
              type="file"
              className={styles.fileInput}
              onChange={handleFileChange}
              multiple
            />
            <div className={styles.helper}>
              1ファイル{maxFileMb}MBまで。メモと同じ項目に保存されます。
            </div>
            {files.length > 0 ? (
              <ul className={styles.fileList}>
                {files.map((file) => (
                  <li key={`${file.name}-${file.size}`} className={styles.fileItem}>
                    <span>{file.name}</span>
                    <span className={styles.fileMeta}>
                      {(file.size / (1024 * 1024)).toFixed(1)}MB
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {fileError ? (
              <div className={styles.error} role="alert">
                {fileError}
              </div>
            ) : null}
          </div>

          <div className={styles.actionRow}>
            <button
              className={styles.button}
              type="button"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "保存中..." : "保存する"}
            </button>
            {authChecked && !session ? (
              <Link className={styles.loginLink} href="/login">
                ログインする
              </Link>
            ) : null}
          </div>
          {status ? (
            <div
              className={status.tone === "error" ? styles.error : styles.status}
              role={status.tone === "error" ? "alert" : "status"}
            >
              {status.text}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
