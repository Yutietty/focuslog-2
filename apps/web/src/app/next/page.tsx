"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { inferNextLane, inferTarget } from "@/lib/inbox-tags";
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

export default function NextPage() {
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

  const nextItems = useMemo(
    () => (items ?? []).filter((item) => inferTarget(item.content) === "next"),
    [items],
  );

  const laneItems = useMemo(() => {
    const lanes = {
      one: [] as InboxItem[],
      fifteen: [] as InboxItem[],
      focus: [] as InboxItem[],
      unspecified: [] as InboxItem[],
    };

    for (const item of nextItems) {
      const lane = inferNextLane(item.content);
      lanes[lane].push(item);
    }

    return lanes;
  }, [nextItems]);

  const renderItem = (item: InboxItem) => {
    const preview = item.content.split("\n").find((line) => line.trim()) ?? "";
    const attachments = Array.isArray(item.attachments)
      ? item.attachments.length
      : 0;

    return (
      <li key={item.id} className={styles.item}>
        <div className={styles.itemMain}>{preview || "(本文なし)"}</div>
        <div className={styles.itemMeta}>
          <span>{new Date(item.created_at).toLocaleString("ja-JP")}</span>
          {attachments > 0 ? <span>添付 {attachments}件</span> : null}
        </div>
      </li>
    );
  };

  const renderLane = (itemsForLane: InboxItem[]) => {
    if (!session) {
      return (
        <div className={styles.emptyState}>
          ログインすると候補が表示されます。
          <Link className={styles.inlineLink} href="/login">
            ログインする
          </Link>
        </div>
      );
    }
    if (isLoading) {
      return <div className={styles.emptyState}>読み込み中...</div>;
    }
    if (itemsForLane.length === 0) {
      return <div className={styles.emptyState}>まだありません。</div>;
    }
    return <ul className={styles.itemList}>{itemsForLane.map(renderItem)}</ul>;
  };

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <div className={styles.headerCopy}>
          <span className={styles.kicker}>今日</span>
          <h1>今日やることを3レーンで整理。</h1>
          <p className={styles.subcopy}>
            受信箱で #今日 と #1分 / #15分 / #集中 を付けると、この3レーンに並びます。
          </p>
        </div>
        <div className={styles.hero}>
          <Image
            src="/images/next-hero.jpg"
            alt=""
            fill
            sizes="(min-width: 900px) 40vw, 100vw"
            className={styles.heroImage}
          />
        </div>
      </section>

      <section className={styles.lanes}>
        <div className={styles.lane}>
          <div className={styles.laneHeader}>
            <h2 className={styles.laneTitle}>1分</h2>
            <span className={styles.laneMeta}>{laneItems.one.length}件</span>
          </div>
          <p className={styles.laneCopy}>すぐ終わる小さな用事。</p>
          {renderLane(laneItems.one)}
        </div>

        <div className={styles.lane}>
          <div className={styles.laneHeader}>
            <h2 className={styles.laneTitle}>15分</h2>
            <span className={styles.laneMeta}>{laneItems.fifteen.length}件</span>
          </div>
          <p className={styles.laneCopy}>15分以内で進めたい作業。</p>
          {renderLane(laneItems.fifteen)}
        </div>

        <div className={styles.lane}>
          <div className={styles.laneHeader}>
            <h2 className={styles.laneTitle}>集中</h2>
            <span className={styles.laneMeta}>{laneItems.focus.length}件</span>
          </div>
          <p className={styles.laneCopy}>集中して進めたい作業。</p>
          {renderLane(laneItems.focus)}
        </div>
      </section>

      <section className={styles.unassignedCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>今日の未分類</h2>
          <p className={styles.cardCopy}>
            #今日 だけ付けたメモはここに表示されます。
          </p>
        </div>
        {!session ? (
          <div className={styles.emptyState}>ログインが必要です。</div>
        ) : isLoading ? (
          <div className={styles.emptyState}>読み込み中...</div>
        ) : laneItems.unspecified.length > 0 ? (
          <ul className={styles.itemList}>
            {laneItems.unspecified.map(renderItem)}
          </ul>
        ) : (
          <div className={styles.emptyState}>未分類の候補はありません。</div>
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
    </main>
  );
}
