import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { QuestionCard } from "@/components/QuestionCard";
import { RouteError, RouteNotFound } from "@/components/RouteError";
import { ScoreRing } from "@/components/ScoreRing";
import { Button } from "@/components/ui/button";
import { createQuestionsOfType } from "@/lib/study.functions";
import { QUESTION_TYPES, TYPE_LABELS, isQuestionType, percentCorrect, topicScores, type QuestionType } from "@/lib/study";
import { sessionQuery } from "@/lib/study-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/session/$sessionId")({
  validateSearch: (s: Record<string, unknown>): { type?: QuestionType } => {
    const t = s["type"];
    return isQuestionType(t) ? { type: t } : {};
  },
  head: () => ({
    meta: [
      { title: "Study session — Recall" },
      { name: "description", content: "Answer practice questions and track your score for this study session." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Study session — Recall" },
      { property: "og:description", content: "Answer practice questions and track your score for this study session." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(sessionQuery(params.sessionId)),
  component: SessionPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function SessionPage() {
  const { sessionId } = Route.useParams();
  const search = Route.useSearch();
  const type: QuestionType = search.type ?? "multiple_choice";
  const { data } = useSuspenseQuery(sessionQuery(sessionId));
  const queryClient = useQueryClient();
  const createType = useServerFn(createQuestionsOfType);

  const addType = useMutation({
    mutationFn: () => createType({ data: { sessionId, type } }),
    onSuccess: async (result) => {
      if (!result.ok) toast.error(result.error);
      await queryClient.invalidateQueries({ queryKey: ["session", sessionId] });
    },
    onError: () => toast.error("Those questions couldn't be made. Please try again."),
  });

  const { session, questions } = data;
  const answered = questions.filter((q) => q.is_correct !== null);
  const correct = answered.filter((q) => q.is_correct).length;
  const topics = topicScores(questions);
  const visible = questions.filter((q) => !q.replaced && q.type === type);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All study sessions
      </Link>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{session.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground" data-testid="score-summary">
            {answered.length > 0
              ? `${correct} of ${answered.length} answered correctly`
              : "Answer a question to start your score."}
            {session.source_label ? ` · From ${session.source_label}` : ""}
          </p>
        </div>
        <ScoreRing percent={percentCorrect(correct, answered.length)} size={96} />
      </div>

      {topics.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Score by topic">
          {topics.map((t) => (
            <li key={t.topic} className="rounded-full border border-border bg-card px-3 py-1 text-xs">
              <span className="font-medium">{t.topic}</span>{" "}
              <span className="text-muted-foreground">{percentCorrect(t.correct, t.answered)}%</span>
            </li>
          ))}
        </ul>
      )}

      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Question type">
        {QUESTION_TYPES.map((t) => (
          <Link
            key={t}
            to="/session/$sessionId"
            params={{ sessionId }}
            search={{ type: t }}
            replace
            aria-current={t === type ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              t === type
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-primary/60",
            )}
          >
            {TYPE_LABELS[t]}
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border px-6 py-10 text-center">
          <h2 className="text-xl font-semibold">{TYPE_LABELS[type]} questions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Get a new set on the same topics in this style. Your score carries over.
          </p>
          <Button className="mt-5" disabled={addType.isPending} onClick={() => addType.mutate()}>
            {addType.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
            {addType.isPending ? "Writing questions…" : `Create ${TYPE_LABELS[type].toLowerCase()} questions`}
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {visible.map((q) => (
            <QuestionCard key={q.id} question={q} sessionId={sessionId} />
          ))}
        </div>
      )}
    </main>
  );
}
