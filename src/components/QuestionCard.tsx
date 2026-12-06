import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, RefreshCw, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { MathText } from "@/components/MathText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { reloadStudyQuestion, submitStudyAnswer } from "@/lib/study.functions";
import type { QuestionRow } from "@/lib/study-queries";
import { cn } from "@/lib/utils";

function optionList(value: QuestionRow["options"]): string[] {
  return Array.isArray(value) ? value.filter((o): o is string => typeof o === "string") : [];
}

export function QuestionCard({ question, sessionId }: { question: QuestionRow; sessionId: string }) {
  const [answer, setAnswer] = useState("");
  const queryClient = useQueryClient();
  const submit = useServerFn(submitStudyAnswer);
  const reload = useServerFn(reloadStudyQuestion);
  const answered = question.is_correct !== null;
  const options = optionList(question.options);
  const isChoice = question.type === "multiple_choice" || question.type === "true_false";

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["session", sessionId] }),
      queryClient.invalidateQueries({ queryKey: ["sessions"] }),
    ]);
  }

  const submitMutation = useMutation({
    mutationFn: () => submit({ data: { questionId: question.id, answer } }),
    onSuccess: async (result) => {
      if (!result.ok) toast.error(result.error);
      await refresh();
    },
    onError: () => toast.error("Your answer couldn't be checked. Please try again."),
  });

  const reloadMutation = useMutation({
    mutationFn: () => reload({ data: { questionId: question.id } }),
    onSuccess: async (result) => {
      if (!result.ok) toast.error(result.error);
      await refresh();
    },
    onError: () => toast.error("A new version couldn't be made. Please try again."),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim()) return;
    submitMutation.mutate();
  }

  const busy = submitMutation.isPending || reloadMutation.isPending;

  return (
    <article
      className="rounded-2xl border border-border bg-card p-5 shadow-paper sm:p-6"
      aria-labelledby={`q-${question.id}`}
      data-testid={`question-${question.position}`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-display text-sm font-semibold text-primary">Question {question.position}</span>
          <Badge variant="secondary" className="max-w-full truncate">
            {question.topic}
          </Badge>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={busy}
          onClick={() => reloadMutation.mutate()}
          aria-label={`New version of question ${question.position}`}
        >
          {reloadMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw aria-hidden="true" />
          )}
          <span className="hidden sm:inline">New version</span>
        </Button>
      </div>

      <h3 id={`q-${question.id}`} className="mt-3 text-lg leading-snug font-medium text-foreground">
        <MathText text={question.prompt} />
      </h3>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {isChoice ? (
          <div role="radiogroup" aria-labelledby={`q-${question.id}`} className="grid gap-2">
            {options.map((option) => {
              const chosen = answered ? question.user_answer === option : answer === option;
              const isRight = answered && option === question.correct_answer;
              const isWrongPick = answered && chosen && !isRight;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  disabled={answered || busy}
                  onClick={() => setAnswer(option)}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                    !answered && "cursor-pointer hover:border-primary/60 hover:bg-secondary",
                    !answered && chosen ? "border-primary bg-secondary" : "border-border",
                    isRight && "border-success bg-success-soft",
                    isWrongPick && "border-destructive bg-destructive-soft",
                  )}
                >
                  <span className="min-w-0"><MathText text={option} /></span>
                  {isRight && <Check className="size-4 shrink-0 text-success" aria-label="Correct answer" />}
                  {isWrongPick && <X className="size-4 shrink-0 text-destructive" aria-label="Your answer" />}
                </button>
              );
            })}
          </div>
        ) : answered ? (
          <p className="rounded-xl border border-border bg-secondary px-4 py-3 text-sm">
            <span className="font-medium">Your answer: </span>
            <MathText text={question.user_answer ?? ""} />
          </p>
        ) : question.type === "fill_blank" ? (
          <Input
            aria-label={`Answer to question ${question.position}`}
            placeholder="Type the missing word or phrase"
            value={answer}
            maxLength={300}
            disabled={busy}
            onChange={(e) => setAnswer(e.target.value)}
          />
        ) : (
          <Textarea
            aria-label={`Answer to question ${question.position}`}
            placeholder="Write your answer in a sentence or two"
            rows={3}
            value={answer}
            maxLength={2000}
            disabled={busy}
            onChange={(e) => setAnswer(e.target.value)}
          />
        )}

        {answered ? (
          <div
            role="status"
            className={cn(
              "rounded-xl border px-4 py-3 text-sm",
              question.is_correct ? "border-success bg-success-soft" : "border-destructive bg-destructive-soft",
            )}
          >
            <p className="flex items-center gap-2 font-semibold">
              {question.is_correct ? (
                <Check className="size-4 text-success" aria-hidden="true" />
              ) : (
                <X className="size-4 text-destructive" aria-hidden="true" />
              )}
              {question.is_correct ? "Correct" : "Not quite"}
            </p>
            {question.feedback && <p className="mt-1"><MathText text={question.feedback} /></p>}
            {(!question.is_correct || !isChoice) && (
              <p className="mt-1">
                <span className="font-medium">Answer: </span>
                <MathText text={question.correct_answer} />
              </p>
            )}
            {question.explanation && <p className="mt-1 text-muted-foreground"><MathText text={question.explanation} /></p>}
          </div>
        ) : (
          <Button type="submit" disabled={busy || !answer.trim()}>
            {submitMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {submitMutation.isPending ? "Checking…" : "Submit answer"}
          </Button>
        )}
      </form>
    </article>
  );
}
