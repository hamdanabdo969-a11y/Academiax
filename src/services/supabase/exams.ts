import { getSupabase } from "@/lib/supabase";
import { QuestionType, type Exam, type Question } from "@/types";
import type { ExamRow } from "@/types/db";
import type { ExamService } from "../types";
import { toServiceError } from "./errors";
import { examToSummary, type QuestionWithOptions } from "./mappers";
import { UnsupportedOperationError } from "./unsupported";

/**
 * Exam listing and the staff detail view. Which exams a caller sees is decided
 * by RLS (students: published exams; admins: all).
 */

type ExamWithCount = ExamRow & { questions?: { count: number }[] | null };

const likeTerm = (search: string) => search.replace(/[%_,()\\]/g, (char) => `\\${char}`);

async function list(params?: { page?: number; pageSize?: number; search?: string }) {
  const page = params?.page || 1;
  const pageSize = params?.pageSize || 10;
  const from = (page - 1) * pageSize;

  let query = getSupabase().from("exams").select("*, questions(count)", { count: "exact" });
  if (params?.search) query = query.ilike("title", `%${likeTerm(params.search)}%`);

  const { data, error, count } = await query.order("title").range(from, from + pageSize - 1);
  if (error) throw toServiceError(error);

  const rows = (data ?? []) as ExamWithCount[];
  return {
    data: rows.map((row) => examToSummary(row, row.questions?.[0]?.count ?? 0)),
    pagination: { page, pageSize, total: count ?? rows.length },
  };
}

export const supabaseExamService: ExamService = {
  getExams: (params) => list(params),

  getStudentExams: async () => (await list({ pageSize: 50 })).data,

  /**
   * Staff view, with answer keys. For a student RLS returns no key rows, so
   * every option comes back `isCorrect: false`; students should be using
   * examSessionService.getExamForTaking instead.
   */
  getExamById: async (id): Promise<Exam | undefined> => {
    const supabase = getSupabase();

    const { data: exam, error } = await supabase.from("exams").select("*").eq("id", id).maybeSingle();
    if (error) throw toServiceError(error);
    if (!exam) return undefined;

    const { data: questionRows, error: questionsError } = await supabase
      .from("questions")
      .select("*, options(*)")
      .eq("exam_id", id);
    if (questionsError) throw toServiceError(questionsError);

    const rows = ((questionRows ?? []) as QuestionWithOptions[]).sort(
      (a, b) => (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER)
    );

    const keys = new Map<string, string>();
    if (rows.length) {
      const { data: keyRows } = await supabase
        .from("question_answer_keys")
        .select("question_id, correct_option_id")
        .in("question_id", rows.map((row) => row.id));
      for (const key of keyRows ?? []) keys.set(key.question_id, key.correct_option_id);
    }

    const questions: Question[] = rows.map((row) => ({
      id: row.id,
      type: QuestionType.SINGLE_CHOICE,
      title: row.text,
      points: row.points ?? 1,
      difficulty: "medium",
      options: [...(row.options ?? [])]
        .sort((a, b) => (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER))
        .map((option) => ({ id: option.id, text: option.text, isCorrect: keys.get(row.id) === option.id })),
    }));

    return {
      ...examToSummary(exam, questions.length),
      questions,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
    };
  },

  createExam: async () => {
    // Writing exams, questions and keys needs a transaction; that belongs in
    // an RPC the contract does not define yet.
    throw new UnsupportedOperationError("Creating an exam");
  },
};
