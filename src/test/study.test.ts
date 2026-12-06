import { describe, expect, it } from "vitest";
import { splitMath } from "@/lib/math-text";
import { isExactMatch, isRepeatPrompt, percentCorrect, topicScores } from "@/lib/study";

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

describe("new versions of a question", () => {
  it("counts a wording the student has already seen as a repeat", () => {
    const seen = ["What is the powerhouse of the cell?", "Which organelle makes ATP?"];
    expect(isRepeatPrompt("  which organelle makes ATP? ", seen)).toBe(true);
    expect(isRepeatPrompt("Where does the Krebs cycle take place?", seen)).toBe(false);
  });
});

describe("maths in question text", () => {
  it("separates maths from the words around it", () => {
    expect(splitMath("Solve \\(x^2 = 9\\) for x.")).toEqual([
      { kind: "text", value: "Solve " },
      { kind: "math", value: "x^2 = 9", block: false },
      { kind: "text", value: " for x." },
    ]);
  });
  it("treats a standalone equation as its own line and leaves prices alone", () => {
    expect(splitMath("\\[E = mc^2\\]")).toEqual([{ kind: "math", value: "E = mc^2", block: true }]);
    expect(splitMath("It costs $5 or $10.")).toEqual([{ kind: "text", value: "It costs $5 or $10." }]);
  });
});
