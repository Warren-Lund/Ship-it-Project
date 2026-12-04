import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { QUESTION_TYPES, createSessionInput, type ActionResult } from "./study";
import { addQuestionType, createSession, gradeAnswer, reloadQuestion, userMessage } from "./study.server";

function fail(error: unknown): { ok: false; error: string } {
  console.error(error);
  return { ok: false, error: userMessage(error) };
}

export const createStudySession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => createSessionInput.parse(d))
  .handler(async ({ data, context }): Promise<ActionResult<{ id: string }>> => {
    try {
      return { ok: true, id: await createSession(context.supabase, context.userId, data) };
    } catch (error) {
      return fail(error);
    }
  });

export const createQuestionsOfType = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ sessionId: z.string().uuid(), type: z.enum(QUESTION_TYPES) }).parse(d))
  .handler(async ({ data, context }): Promise<ActionResult> => {
    try {
      await addQuestionType(context.supabase, context.userId, data.sessionId, data.type);
      return { ok: true };
    } catch (error) {
      return fail(error);
    }
  });

export const reloadStudyQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ questionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<ActionResult> => {
    try {
      await reloadQuestion(context.supabase, context.userId, data.questionId);
      return { ok: true };
    } catch (error) {
      return fail(error);
    }
  });

export const submitStudyAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ questionId: z.string().uuid(), answer: z.string().max(4000) }).parse(d))
  .handler(async ({ data, context }): Promise<ActionResult> => {
    try {
      await gradeAnswer(context.supabase, data.questionId, data.answer);
      return { ok: true };
    } catch (error) {
      return fail(error);
    }
  });
