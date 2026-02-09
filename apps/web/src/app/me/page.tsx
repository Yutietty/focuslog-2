"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  PERSONALITY_QUESTIONS,
  PERSONALITY_TRAITS,
  computePersonalityResult,
  scoreExplanation,
  scoreLabel,
  type PersonalityAnswers,
  type PersonalityTrait,
} from "@/lib/personality";
import styles from "./page.module.css";

const SCALE_OPTIONS = [
  { value: 1, label: "ぜんぜん当てはまらない" },
  { value: 2, label: "あまり当てはまらない" },
  { value: 3, label: "どちらでもない" },
  { value: 4, label: "けっこう当てはまる" },
  { value: 5, label: "めっちゃ当てはまる" },
];

export default function MePage() {
  const [answers, setAnswers] = useState<Partial<PersonalityAnswers>>({});
  const [showResult, setShowResult] = useState(false);
  const [diagnosticStatus, setDiagnosticStatus] = useState<string | null>(null);

  const isComplete = PERSONALITY_QUESTIONS.every(
    (question) => typeof answers[question.id] === "number",
  );
  const result = isComplete
    ? computePersonalityResult(answers as PersonalityAnswers)
    : null;

  const handleShowResult = () => {
    if (!isComplete) {
      setDiagnosticStatus("すべての質問に回答してください。");
      setShowResult(false);
      return;
    }

    setDiagnosticStatus(null);
    setShowResult(true);
  };

  const handleReset = () => {
    setAnswers({});
    setShowResult(false);
    setDiagnosticStatus(null);
  };

  const traitKeys = Object.keys(PERSONALITY_TRAITS) as PersonalityTrait[];

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <div className={styles.headerCopy}>
          <span className={styles.kicker}>自分</span>
          <h1>自分の設定をまとめて確認。</h1>
          <p className={styles.subcopy}>
            アカウントやバックアップなど、基本の設定をまとめています。
          </p>
        </div>
        <div className={styles.hero}>
          <Image
            src="/images/me-hero.jpg"
            alt=""
            fill
            sizes="(min-width: 900px) 40vw, 100vw"
            className={styles.heroImage}
          />
        </div>
      </section>

      <section className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>バックアップと復元</h2>
            <p className={styles.cardCopy}>
              必要に応じてデータを書き出したり、復元したりできます。
            </p>
          </div>
          <Link className={styles.buttonLink} href="/settings/backup">
            バックアップ画面へ
          </Link>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>アカウント</h2>
            <p className={styles.cardCopy}>
              ログインするとクラウド保存が使えます。
            </p>
          </div>
          <Link className={styles.buttonLink} href="/login">
            ログイン画面を開く
          </Link>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>連携</h2>
            <p className={styles.cardCopy}>
              連携機能は準備中です。カレンダーなどは後日対応します。
            </p>
          </div>
          <button className={styles.button} type="button" disabled>
            連携は準備中
          </button>
        </div>
      </section>

      <section className={styles.diagnosticCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>サクッと性格診断</h2>
          <p className={styles.cardCopy}>
            6つの質問で、今の仕事スタイルを3つの軸で整理します。
          </p>
        </div>
        <p className={styles.diagnosticNote}>
          回答はこの画面内だけで使われ、保存されません。
        </p>

        <div className={styles.questionList}>
          {PERSONALITY_QUESTIONS.map((question, index) => (
            <fieldset key={question.id} className={styles.question}>
              <legend className={styles.questionTitle}>
                {index + 1}. {question.prompt}
              </legend>
              <div className={styles.scale}>
                {SCALE_OPTIONS.map((option) => (
                  <label
                    key={`${question.id}-${option.value}`}
                    className={styles.scaleOption}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.value}
                      checked={answers[question.id] === option.value}
                      onChange={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: option.value,
                        }))
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        <div className={styles.diagnosticActions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleShowResult}
          >
            診断結果を見る
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleReset}
          >
            リセット
          </button>
        </div>

        {diagnosticStatus ? (
          <p className={styles.error} role="alert">
            {diagnosticStatus}
          </p>
        ) : null}

        {showResult && result ? (
          <div className={styles.resultGrid}>
            {traitKeys.map((trait) => {
              const score = result[trait];
              const info = PERSONALITY_TRAITS[trait];
              return (
                <div key={trait} className={styles.resultCard}>
                  <div className={styles.resultHeader}>
                    <div>
                      <p className={styles.resultLabel}>{info.label}</p>
                      <p className={styles.resultMeta}>{info.description}</p>
                    </div>
                    <div className={styles.resultScoreBox}>
                      <span className={styles.resultScore}>{score}</span>
                      <span className={styles.resultScoreHint}>
                        {scoreLabel(score)}
                      </span>
                    </div>
                  </div>
                  <p className={styles.resultCopy}>
                    {scoreExplanation(trait, score)}
                  </p>
                </div>
              );
            })}
          </div>
        ) : null}
      </section>
    </main>
  );
}
