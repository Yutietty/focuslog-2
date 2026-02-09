"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { inferTarget } from "@/lib/inbox-tags";
import styles from "./page.module.css";

type InboxItem = {
  id: string;
  content: string;
  created_at: string;
  attachments: unknown;
};

type StatusMessage = {
  tone: "info" | "error";
  text: string;
};

export default function DecisionsPage() {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [status, setStatus] = useState<StatusMessage | null>(null);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setItems(null);
        setStatus(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setItems(null);
      setStatus(null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !session?.user) {
      return;
    }

    let active = true;

    supabase
      .from("inbox_items")
      .select("id, content, created_at, attachments")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (!active) {
          return;
        }
        if (error) {
          setStatus({
            tone: "error",
            text: "候補の読み込みに失敗しました。",
          });
          setItems([]);
        } else {
          setStatus(null);
          setItems((data ?? []) as InboxItem[]);
        }
      });

    return () => {
      active = false;
    };
  }, [supabase, session]);

  const isLoading = Boolean(session) && items === null;

  const decisionItems = useMemo(
    () => (items ?? []).filter((item) => inferTarget(item.content) === "decisions"),
    [items],
  );

  const unassignedItems = useMemo(
    () => (items ?? []).filter((item) => inferTarget(item.content) === "unknown"),
    [items],
  );

  const renderItem = (item: InboxItem) => {
    const preview = item.content.split("\n").find((line) => line.trim()) ?? "";
    const attachments = Array.isArray(item.attachments)
      ? item.attachments.length
      : 0;

    return (
      <li key={item.id} className={styles.candidateItem}>
        <div className={styles.candidateMain}>{preview || "(本文なし)"}</div>
        <div className={styles.candidateMeta}>
          <span>{new Date(item.created_at).toLocaleString("ja-JP")}</span>
          {attachments > 0 ? <span>添付 {attachments}件</span> : null}
        </div>
      </li>
    );
  };

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <div className={styles.headerCopy}>
          <span className={styles.kicker}>案件</span>
          <h1>案件候補を整理して、確定へ進める。</h1>
          <p className={styles.subcopy}>
            受信箱のメモに #案件 を付けると、ここに候補として表示されます。
          </p>
        </div>
        <div className={styles.hero}>
          <Image
            src="/images/decisions-hero.jpg"
            alt=""
            fill
            sizes="(min-width: 900px) 40vw, 100vw"
            className={styles.heroImage}
          />
        </div>
      </section>

      <section className={styles.candidateCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>受信箱からの候補</h2>
          <p className={styles.cardCopy}>
            候補から案件にしたいものを選びます。
          </p>
        </div>
        {!session ? (
          <div className={styles.emptyState}>
            ログインすると候補が表示されます。
            <Link className={styles.inlineLink} href="/login">
              ログインする
            </Link>
          </div>
        ) : isLoading ? (
          <div className={styles.emptyState}>読み込み中...</div>
        ) : decisionItems.length > 0 ? (
          <ul className={styles.candidateList}>
            {decisionItems.map(renderItem)}
          </ul>
        ) : (
          <div className={styles.emptyState}>候補はまだありません。</div>
        )}
        {status ? (
          <p
            className={status.tone === "error" ? styles.error : styles.status}
            role={status.tone === "error" ? "alert" : "status"}
          >
            {status.text}
          </p>
        ) : null}
      </section>

      <section className={styles.candidateCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>未整理メモ</h2>
          <p className={styles.cardCopy}>
            受信箱で #案件 か #今日 を付けると自動で振り分けられます。
          </p>
        </div>
        {!session ? (
          <div className={styles.emptyState}>ログインが必要です。</div>
        ) : isLoading ? (
          <div className={styles.emptyState}>読み込み中...</div>
        ) : unassignedItems.length > 0 ? (
          <ul className={styles.candidateList}>
            {unassignedItems.map(renderItem)}
          </ul>
        ) : (
          <div className={styles.emptyState}>未整理のメモはありません。</div>
        )}
      </section>

      <section className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>下書きの承認</h2>
          <p className={styles.cardCopy}>
            下書きを確認して、案件として確定するものを選びます。
          </p>
        </div>
          <div className={styles.emptyState}>承認待ちの下書きはありません。</div>
          <button
            className={`${styles.button} ${styles.buttonPrimary}`}
            type="button"
            disabled
          >
            下書きを承認
          </button>
          <p className={styles.helper}>承認フローは準備中です。</p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>進行中の案件</h2>
            <p className={styles.cardCopy}>
              背景、重要度、次の一手をまとめて管理します。
            </p>
          </div>
          <div className={styles.emptyState}>案件はまだありません。</div>
          <button className={styles.button} type="button" disabled>
            案件を追加
          </button>
        </div>
      </section>
    </main>
  );
}
