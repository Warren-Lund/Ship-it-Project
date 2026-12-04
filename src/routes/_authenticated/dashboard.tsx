import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { FileText, Link2, PenLine, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { NewSessionForm } from "@/components/NewSessionForm";
import { RouteError, RouteNotFound } from "@/components/RouteError";
import { ScoreRing } from "@/components/ScoreRing";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { percentCorrect } from "@/lib/study";
import { sessionsQuery } from "@/lib/study-queries";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your study sessions — Recall" },
      { name: "description", content: "Start a new study guide and revisit your saved study sessions and scores." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Your study sessions — Recall" },
      { property: "og:description", content: "Start a new study guide and revisit your saved study sessions and scores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(sessionsQuery),
  component: Dashboard,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const SOURCE_ICONS = { file: FileText, link: Link2, prompt: PenLine } as const;

function Dashboard() {
  const { data: sessions } = useSuspenseQuery(sessionsQuery);
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("study_sessions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
    onError: () => toast.error("That session couldn't be deleted. Please try again."),
  });

  const totalAnswered = sessions.reduce((sum, s) => sum + (s.answered ?? 0), 0);
  const totalCorrect = sessions.reduce((sum, s) => sum + (s.correct ?? 0), 0);
  const overall = percentCorrect(totalCorrect, totalAnswered);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      <NewSessionForm />

      <section aria-labelledby="sessions-heading">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h1 id="sessions-heading" className="text-3xl font-semibold">
              Your study sessions
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {totalAnswered > 0
                ? `Overall: ${totalCorrect} of ${totalAnswered} answers correct across ${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}.`
                : "Your overall score appears here once you answer a question."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-muted-foreground sm:inline">Overall</span>
            <ScoreRing percent={overall} size={84} />
          </div>
        </div>

        {sessions.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-border px-6 py-10 text-center text-muted-foreground">
            No study sessions yet. Create your first one above.
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {sessions.map((s) => {
              if (!s.id) return null;
              const id = s.id;
              const kind = s.source_kind === "link" || s.source_kind === "prompt" ? s.source_kind : "file";
              const Icon = SOURCE_ICONS[kind];
              const answered = s.answered ?? 0;
              const correct = s.correct ?? 0;
              return (
                <li
                  key={id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-paper"
                >
                  <ScoreRing percent={percentCorrect(correct, answered)} size={64} />
                  <div className="min-w-0">
                    <Link
                      to="/session/$sessionId"
                      params={{ sessionId: id }}
                      className="block truncate font-display text-lg font-semibold text-foreground underline-offset-4 hover:underline"
                    >
                      {s.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{s.source_label || "Study material"}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {answered > 0 ? `${correct} of ${answered} correct` : "Not started"}
                      {s.updated_at ? ` · ${new Date(s.updated_at).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${s.title ?? "session"}`}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this study session?</AlertDialogTitle>
                        <AlertDialogDescription>
                          "{s.title}" and its score will be removed for good.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep it</AlertDialogCancel>
                        <AlertDialogAction onClick={() => remove.mutate(id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
