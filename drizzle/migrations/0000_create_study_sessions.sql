CREATE TABLE public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  source_kind text NOT NULL,
  source_label text NOT NULL DEFAULT '',
  source_text text NOT NULL DEFAULT '',
  focus text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX study_sessions_user_id_idx ON public.study_sessions (user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions TO authenticated;
GRANT ALL ON public.study_sessions TO service_role;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own sessions select" ON public.study_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own sessions insert" ON public.study_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own sessions update" ON public.study_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own sessions delete" ON public.study_sessions FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  position integer NOT NULL,
  topic text NOT NULL,
  type text NOT NULL,
  prompt text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  correct_answer text NOT NULL,
  explanation text NOT NULL DEFAULT '',
  user_answer text,
  is_correct boolean,
  feedback text,
  answered_at timestamptz,
  replaced boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX questions_session_id_idx ON public.questions (session_id, type, position);
CREATE INDEX questions_user_id_idx ON public.questions (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.questions TO authenticated;
GRANT ALL ON public.questions TO service_role;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own questions select" ON public.questions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own questions insert" ON public.questions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own questions update" ON public.questions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own questions delete" ON public.questions FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE VIEW public.study_session_stats WITH (security_invoker = true) AS
SELECT s.id, s.user_id, s.title, s.source_kind, s.source_label, s.created_at, s.updated_at,
  count(q.id) FILTER (WHERE q.is_correct IS NOT NULL)::int AS answered,
  count(q.id) FILTER (WHERE q.is_correct)::int AS correct
FROM public.study_sessions s
LEFT JOIN public.questions q ON q.session_id = s.id
GROUP BY s.id;
GRANT SELECT ON public.study_session_stats TO authenticated;
GRANT ALL ON public.study_session_stats TO service_role;