import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const sessionsQuery = queryOptions({
  queryKey: ["sessions"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("study_session_stats")
      .select("id, title, source_kind, source_label, updated_at, answered, correct")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const sessionQuery = (sessionId: string) =>
  queryOptions({
    queryKey: ["session", sessionId],
    queryFn: async () => {
      const { data: session, error } = await supabase
        .from("study_sessions")
        .select("id, title, source_kind, source_label, focus")
        .eq("id", sessionId)
        .maybeSingle();
      if (error) throw error;
      if (!session) throw notFound();
      const { data: questions, error: qError } = await supabase
        .from("questions")
        .select(
          "id, position, topic, type, prompt, options, correct_answer, explanation, user_answer, is_correct, feedback, replaced",
        )
        .eq("session_id", sessionId)
        .order("position");
      if (qError) throw qError;
      return { session, questions };
    },
  });

export type SessionData = Awaited<ReturnType<NonNullable<ReturnType<typeof sessionQuery>["queryFn"]>>>;
export type QuestionRow = SessionData["questions"][number];
