import { z } from "zod";

export const QUESTION_TYPES = ["multiple_choice", "true_false", "fill_blank", "open_ended"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  fill_blank: "Fill in the blank",
  open_ended: "Open ended",
};

export function isQuestionType(value: unknown): value is QuestionType {
  return typeof value === "string" && (QUESTION_TYPES as readonly string[]).includes(value);
}

/** Whole-number percentage of answered questions that were right; null before any answer. */
export function percentCorrect(correct: number, answered: number): number | null {
  if (answered <= 0) return null;
  return Math.round((correct / answered) * 100);
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "");
}

export function isExactMatch(answer: string, correct: string): boolean {
  return normalizeAnswer(answer) !== "" && normalizeAnswer(answer) === normalizeAnswer(correct);
}

/** True when a new version's wording matches a version the student has already been shown. */
export function isRepeatPrompt(prompt: string, earlier: string[]): boolean {
  const fresh = normalizeAnswer(prompt);
  return earlier.some((p) => normalizeAnswer(p) === fresh);
}

export type TopicScore = { topic: string; correct: number; answered: number };

/** Score per topic, counting every answered question (reloaded ones included). */
export function topicScores(rows: { topic: string; is_correct: boolean | null }[]): TopicScore[] {
  const map = new Map<string, TopicScore>();
  for (const row of rows) {
    if (row.is_correct === null) continue;
    const entry = map.get(row.topic) ?? { topic: row.topic, correct: 0, answered: 0 };
    entry.answered += 1;
    if (row.is_correct) entry.correct += 1;
    map.set(row.topic, entry);
  }
  return [...map.values()];
}

export const MAX_SOURCE_CHARS = 60_000;

export const createSessionInput = z.object({
  kind: z.enum(["file", "link", "prompt"]),
  text: z.string().max(400_000).optional(),
  url: z.string().max(2000).optional(),
  label: z.string().max(200).optional(),
  focus: z.string().max(1000).optional(),
  count: z.number().int().min(3).max(15),
});
export type CreateSessionInput = z.infer<typeof createSessionInput>;

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };
