"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import styles from "./page.module.css";

type StatusMessage = {
  tone: "success" | "error";
  text: string;
};

export default function LoginPage() {
  const supabase = getSupabaseClient();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    if (!supabase) {
      setStatus({
        tone: "error",
        text: "Supabaseの設定が見つかりません。環境変数を確認してください。",
      });
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setStatus({
        tone: "error",
        text: "ログインに失敗しました。入力内容を確認してください。",
      });
      setIsLoading(false);
      return;
    }

    setStatus({ tone: "success", text: "ログインしました。" });
    setIsLoading(false);
    router.push("/inbox");
  };

  const handleSignUp = async () => {
    setStatus(null);

    if (!supabase) {
      setStatus({
        tone: "error",
        text: "Supabaseの設定が見つかりません。環境変数を確認してください。",
      });
      return;
    }

    if (!email || !password) {
      setStatus({
        tone: "error",
        text: "メールアドレスとパスワードを入力してください。",
      });
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setStatus({
        tone: "error",
        text: "アカウント作成に失敗しました。入力内容を確認してください。",
      });
      setIsLoading(false);
      return;
    }

    setStatus({
      tone: "success",
      text: "アカウントを作成しました。必要に応じて確認メールをご確認ください。",
    });
    setIsLoading(false);
  };

  const handleSignOut = async () => {
    setStatus(null);

    if (!supabase) {
      setStatus({
        tone: "error",
        text: "Supabaseの設定が見つかりません。環境変数を確認してください。",
      });
      return;
    }

    setIsLoading(true);
    await supabase.auth.signOut();
    setSession(null);
    setIsLoading(false);
  };

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <span className={styles.kicker}>ログイン</span>
        <h1>保存を使うにはログインが必要です。</h1>
        <p className={styles.subcopy}>
          メールアドレスとパスワードでログインします。
        </p>
      </section>

      <section className={styles.card}>
        {session ? (
          <div className={styles.sessionBox}>
            <p className={styles.sessionText}>ログイン済みです。</p>
            <div className={styles.buttonRow}>
              <Link className={styles.buttonLink} href="/inbox">
                受信箱へ戻る
              </Link>
              <button
                className={styles.button}
                type="button"
                onClick={handleSignOut}
                disabled={isLoading}
              >
                ログアウト
              </button>
            </div>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSignIn}>
            <label className={styles.label} htmlFor="email">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={styles.input}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label className={styles.label} htmlFor="password">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={styles.input}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <div className={styles.buttonRow}>
              <button
                className={styles.buttonPrimary}
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "処理中..." : "ログイン"}
              </button>
              <button
                className={styles.button}
                type="button"
                onClick={handleSignUp}
                disabled={isLoading}
              >
                アカウント作成
              </button>
            </div>
          </form>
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
