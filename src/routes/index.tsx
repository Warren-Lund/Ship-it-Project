import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileUp, ListChecks, RefreshCw, TrendingUp } from "lucide-react";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Recall — study guides from your own material" },
      {
        name: "description",
        content: "Upload a file, paste a link or describe a topic. Recall writes practice questions and tracks your score.",
      },
      { property: "og:title", content: "Recall — study guides from your own material" },
      {
        property: "og:description",
        content: "Upload a file, paste a link or describe a topic. Recall writes practice questions and tracks your score.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: FileUp, title: "Bring your own material", text: "Upload notes or a chapter, paste a link, or just describe a topic." },
  { icon: ListChecks, title: "Questions by topic", text: "Every question is numbered and labeled with the idea it tests." },
  { icon: RefreshCw, title: "Fresh versions", text: "Reload any question for a new take on the same topic." },
  { icon: TrendingUp, title: "See your score", text: "Each session saves with the percentage you got right." },
];

function Index() {
  const navigate = useNavigate();

  // Signed-in visitors (including those returning from Google or Lovable sign-in) go to their home.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) void navigate({ to: "/dashboard", replace: true });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <Button asChild variant="ghost">
          <Link to="/auth">Sign in</Link>
        </Button>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6 sm:pt-20">
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">Your interactive study guide</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] font-semibold text-balance sm:text-7xl">
          Turn anything you're reading into a <span className="text-primary italic">practice test.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Recall reads your file or link, writes questions on what matters, checks your answers and keeps score.
        </p>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link to="/auth">Start studying</Link>
          </Button>
        </div>
        <ul className="mt-16 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f.title} className="rounded-2xl border border-border bg-card p-5 shadow-paper">
              <f.icon className="size-5 text-primary" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
