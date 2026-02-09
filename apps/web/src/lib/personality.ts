export type PersonalityTrait = "structure" | "momentum" | "reflection";

export type PersonalityQuestionId =
  | "plan_before_action"
  | "change_plans_often"
  | "start_quickly"
  | "delay_when_hard"
  | "daily_review"
  | "recording_bothersome";

export type PersonalityQuestion = {
  id: PersonalityQuestionId;
  prompt: string;
  trait: PersonalityTrait;
  reverse?: boolean;
};

export type PersonalityAnswers = Record<PersonalityQuestionId, number>;

export type PersonalityScores = Record<PersonalityTrait, number>;

export type PersonalityTraitInfo = {
  label: string;
  description: string;
  high: string;
  mid: string;
  low: string;
};

export const PERSONALITY_TRAITS: Record<PersonalityTrait, PersonalityTraitInfo> =
  {
    structure: {
      label: "段取り力",
      description: "予定や手順を固める傾向",
      high: "先に段取りを作って安心したいタイプ。",
      mid: "計画とノリのバランス型。",
      low: "とりあえず動いてから考えるタイプ。",
    },
    momentum: {
      label: "着手スピード",
      description: "やると決めたら動ける速さ",
      high: "思いついたらすぐ動けるタイプ。",
      mid: "状況を整えてから動くタイプ。",
      low: "スタートまでに時間がかかりがち。",
    },
    reflection: {
      label: "振り返り度",
      description: "記録や内省を大事にする傾向",
      high: "振り返りで学びを貯めるタイプ。",
      mid: "必要なときだけ振り返るタイプ。",
      low: "振り返りは少なめで前に進むタイプ。",
    },
  };

export const PERSONALITY_QUESTIONS: PersonalityQuestion[] = [
  {
    id: "plan_before_action",
    prompt: "動く前にざっくり段取りを決めがちだ。",
    trait: "structure",
  },
  {
    id: "change_plans_often",
    prompt: "その日の気分で予定を変えがちだ。",
    trait: "structure",
    reverse: true,
  },
  {
    id: "start_quickly",
    prompt: "やると決めたらすぐ着手する。",
    trait: "momentum",
  },
  {
    id: "delay_when_hard",
    prompt: "難しそうだと後回しにしがちだ。",
    trait: "momentum",
    reverse: true,
  },
  {
    id: "daily_review",
    prompt: "1日の終わりに軽く振り返る。",
    trait: "reflection",
  },
  {
    id: "recording_bothersome",
    prompt: "記録を残すのは正直めんどい。",
    trait: "reflection",
    reverse: true,
  },
];

export function computePersonalityResult(
  answers: PersonalityAnswers,
): PersonalityScores {
  const totals: Record<PersonalityTrait, { sum: number; count: number }> = {
    structure: { sum: 0, count: 0 },
    momentum: { sum: 0, count: 0 },
    reflection: { sum: 0, count: 0 },
  };

  for (const question of PERSONALITY_QUESTIONS) {
    const value = answers[question.id];
    const normalized = ((value - 1) / 4) * 100;
    const score = question.reverse ? 100 - normalized : normalized;
    totals[question.trait].sum += score;
    totals[question.trait].count += 1;
  }

  return {
    structure: Math.round(totals.structure.sum / totals.structure.count),
    momentum: Math.round(totals.momentum.sum / totals.momentum.count),
    reflection: Math.round(totals.reflection.sum / totals.reflection.count),
  };
}

export function scoreLabel(score: number): string {
  if (score >= 70) {
    return "高め";
  }
  if (score >= 40) {
    return "中間";
  }
  return "低め";
}

export function scoreExplanation(
  trait: PersonalityTrait,
  score: number,
): string {
  const info = PERSONALITY_TRAITS[trait];
  if (score >= 70) {
    return info.high;
  }
  if (score >= 40) {
    return info.mid;
  }
  return info.low;
}
