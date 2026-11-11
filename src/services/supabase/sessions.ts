import { getSupabase } from "@/lib/supabase";
import type { AnswerValue, ExamResult } from "@/types";
import type { ExamRow, ExamSessionRow, StartExamSessionResult, SubmitExamSessionResult } from "@/types/db";
import { ServiceError } from "../errors";
import type { ExamSessionService, ResultService } from "../types";
import { toServiceError } from "./errors";
import {
  examToTaking,
  firstRow,
  resultFromRpc,
  resultFromSession,
  sessionFromRow,
  type QuestionWithOptions,
} from "./mappers";

/**
 * Sitting an exam against Supabase. The browser never decides anything here:
 *  - start_exam_session creates the session and sets started_at / deadline_at;
 *  - save_answer stores one answer and refuses after the deadline;
 *  - submit_exam_session scores against question_answer_keys and closes it.
 * Nothing in this file reads question_answer_keys, and RLS must make sure it
 * could not even if it tried.
 */

async function requireUserId(): Promise<string> {
  const { data } = await getSupabase().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new ServiceError("UNAUTHENTICATED", "No active session.");
  return id;
}

type SessionWithExam = ExamSessionRow & { exams?: ExamRow | null };

/** A session row with its exam, for the pass mark. Null if RLS hides it. */
async function loadSession(sessionId: string): Promise<SessionWithExam | null> {
  const { data, error } = await getSupabase()
    .from("exam_sessions")
    .select("*, exams(*)")
    .eq("id", sessionId)
    .maybeSingle();

  if (error) throw toServiceError(error);
  return (data as SessionWithExam | null) ?? null;
}

export const supabaseExamSessionService: ExamSessionService = {
  getExamForTaking: async (examId) => {
    const supabase = getSupabase();

    const { data: exam, error: examError } = await supabase.from("exams").select("*").eq("id", examId).maybeSingle();
    if (examError) throw toServiceError(examError);
    if (!exam) return null;

    // `*` keeps this working whichever optional columns exist. The answer key
    // is a separate table students cannot read, so it cannot ride along.
    const { data: questions, error: questionsError } = await supabase
      .from("questions")
      .select("*, options(*)")
      .eq("exam_id", examId);
    if (questionsError) throw toServiceError(questionsError);

    return examToTaking(exam, (questions ?? []) as QuestionWithOptions[]);
  },

  getActiveSession: async (examId) => {
    const userId = await requireUserId();
    const { data, error } = await getSupabase()
      .from("exam_sessions")
      .select("*")
      .eq("exam_id", examId)
      .eq("user_id", userId)
      .is("submitted_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw toServiceError(error);
    if (!data) return null;

    const session = sessionFromRow(data);
    // Past its deadline by the device clock: leave it to the server to close.
    return session.deadlineAt.getTime() > Date.now() ? session : null;
  },

  startSession: async (examId) => {
    const { data, error } = await getSupabase().rpc("start_exam_session", { exam_id: examId });
    if (error) throw toServiceError(error);

    const row = firstRow(data as unknown as StartExamSessionResult | StartExamSessionResult[] | null);
    if (!row) throw new ServiceError("UNKNOWN", "start_exam_session returned no session.");
    return sessionFromRow(row, examId);
  },

  getAnswers: async (sessionId) => {
    const { data, error } = await getSupabase()
      .from("session_answers")
      .select("question_id, option_id")
      .eq("session_id", sessionId);
    if (error) throw toServiceError(error);

    const answers: Record<string, AnswerValue> = {};
    for (const row of data ?? []) answers[row.question_id] = row.option_id;
    return answers;
  },

  saveAnswer: async (sessionId, questionId, value) => {
    // The contract stores one option per question.
    if (typeof value !== "string" || !value) {
      throw new ServiceError("UNKNOWN", "Only single-choice answers can be saved with the current schema.");
    }

    const { error } = await getSupabase().rpc("save_answer", {
      session_id: sessionId,
      question_id: questionId,
      option_id: value,
    });
    if (error) throw toServiceError(error);
  },

  submitSession: async (sessionId): Promise<ExamResult> => {
    const { data, error } = await getSupabase().rpc("submit_exam_session", { session_id: sessionId });

    if (error) {
      const mapped = toServiceError(error);
      // Already submitted (a second click, another tab, or the server closing
      // it at the deadline): the stored result is the answer, not an error.
      if (mapped.code === "SESSION_CLOSED") {
        const existing = await supabaseResultService.getResult(sessionId).catch(() => null);
        if (existing) return existing;
      }
      throw mapped;
    }

    const payload = firstRow(data as unknown as SubmitExamSessionResult | number | (SubmitExamSessionResult | number)[] | null);
    if (payload === undefined) throw new ServiceError("UNKNOWN", "submit_exam_session returned no result.");

    // Best effort: the pass mark and exam id make the result screen complete,
    // but a failure to read them must not hide a successful submission.
    const session = await loadSession(sessionId).catch(() => null);
    return resultFromRpc(payload, {
      sessionId,
      examId: session?.exam_id ?? "",
      passingScore: session?.exams?.passing_score,
    });
  },
};

export const supabaseResultService: ResultService = {
  getResult: async (sessionId) => {
    const session = await loadSession(sessionId);
    return session ? resultFromSession(session, session.exams?.passing_score) : null;
  },

  getLatestResult: async (examId) => {
    const userId = await requireUserId();
    const { data, error } = await getSupabase()
      .from("exam_sessions")
      .select("*, exams(*)")
      .eq("exam_id", examId)
      .eq("user_id", userId)
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw toServiceError(error);
    const session = data as SessionWithExam | null;
    return session ? resultFromSession(session, session.exams?.passing_score) : null;
  },
};
