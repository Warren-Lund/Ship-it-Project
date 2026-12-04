import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Recall" },
      { name: "description", content: "Choose a new password for your Recall account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Set a new password — Recall" },
      { property: "og:description", content: "Choose a new password for your Recall account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("That didn't work. Open the link from your email again, then retry.");
      return;
    }
    toast.success("Password updated.");
    void navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-10">
      <Logo />
      <main className="mt-8 w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-paper">
        <h1 className="text-3xl font-semibold">Set a new password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="h-10 w-full" disabled={busy}>
            Save password
          </Button>
        </form>
      </main>
    </div>
  );
}
