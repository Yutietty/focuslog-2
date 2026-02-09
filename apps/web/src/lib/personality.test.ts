import { describe, expect, it } from "vitest";
import {
  PERSONALITY_QUESTIONS,
  computePersonalityResult,
  type PersonalityAnswers,
} from "./personality";

describe("computePersonalityResult", () => {
  it("scores high when positive answers are strong and reverse answers are low", () => {
    const answers = Object.fromEntries(
      PERSONALITY_QUESTIONS.map((question) => [
        question.id,
        question.reverse ? 1 : 5,
      ]),
    ) as PersonalityAnswers;

    const result = computePersonalityResult(answers);

    expect(result.structure).toBeGreaterThan(70);
    expect(result.momentum).toBeGreaterThan(70);
    expect(result.reflection).toBeGreaterThan(70);
  });

  it("scores low when positive answers are low and reverse answers are high", () => {
    const answers = Object.fromEntries(
      PERSONALITY_QUESTIONS.map((question) => [
        question.id,
        question.reverse ? 5 : 1,
      ]),
    ) as PersonalityAnswers;

    const result = computePersonalityResult(answers);

    expect(result.structure).toBeLessThan(30);
    expect(result.momentum).toBeLessThan(30);
    expect(result.reflection).toBeLessThan(30);
  });

  it("scores around the middle for neutral answers", () => {
    const answers = Object.fromEntries(
      PERSONALITY_QUESTIONS.map((question) => [question.id, 3]),
    ) as PersonalityAnswers;

    const result = computePersonalityResult(answers);

    expect(result.structure).toBe(50);
    expect(result.momentum).toBe(50);
    expect(result.reflection).toBe(50);
  });
});
