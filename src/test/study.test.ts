import { describe, expect, it } from "vitest";
import { isExactMatch, percentCorrect, topicScores } from "@/lib/study";

describe("session score", () => {
  it("is the share of answered questions that were right", () => {
    expect(percentCorrect(3, 4)).toBe(75);
    expect(percentCorrect(2, 3)).toBe(67);
    expect(percentCorrect(0, 5)).toBe(0);
  });

  it("has no percentage before anything is answered", () => {
    expect(percentCorrect(0, 0)).toBeNull();
  });

  it("ignores unanswered questions and groups by topic", () => {
    expect(
      topicScores([
        { topic: "Cells", is_correct: true },
        { topic: "Cells", is_correct: false },
        { topic: "Cells", is_correct: null },
        { topic: "DNA", is_correct: true },
      ]),
    ).toEqual([
      { topic: "Cells", correct: 1, answered: 2 },
      { topic: "DNA", correct: 1, answered: 1 },
    ]);
  });
});

describe("answer matching", () => {
  it("ignores case, spacing and trailing punctuation", () => {
    expect(isExactMatch("  Mitochondria. ", "mitochondria")).toBe(true);
  });
  it("rejects a different or empty answer", () => {
    expect(isExactMatch("nucleus", "mitochondria")).toBe(false);
    expect(isExactMatch("", "")).toBe(false);
  });
});
