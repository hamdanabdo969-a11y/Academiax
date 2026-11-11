import type {
  DbRole,
  ExamRow,
  ExamSessionRow,
  OptionRow,
  ProfileRow,
  QuestionRow,
  StartExamSessionResult,
  SubmitExamSessionResult,
} from "@/types/db";
import {
  ExamStatus,
  QuestionType,
  UserRole,
  type Exam,
  type ExamForTaking,
  type ExamResult,
  type ExamSession,
  type TakingQuestion,
  type User,
} from "@/types";
import { MappingError, requireDate, toDate } from "../mappers";

/**
 * Row-to-domain mappers for the Supabase adapter. Pure functions: every
 * assumption about column names and shapes is in this file and is unit-tested
 * without a database.
 */

/**
 * profiles.role -> app role. Unknown values map to STUDENT, the least
 * privileged role; real enforcement is RLS, this only picks which UI to show.
 */
export function roleFromDb(role: string | null | undefined): UserRole {
  switch ((role || "").toLowerCase() as DbRole) {
    case "admin":
      return UserRole.SUPER_ADMIN;
    case "instructor":
      return UserRole.INSTRUCTOR;
    default:
      return UserRole.STUDENT;
  }
}

export interface AuthIdentity {
  id: string;
  email?: string | null;
  created_at?: string | null;
  last_sign_in_at?: string | null;
}

/** Joins a profile row with what Supabase Auth knows about the same user. */
export function profileToUser(profile: ProfileRow, identity?: AuthIdentity): User {
  const email = identity?.email || profile.email || "";
  const createdAt = toDate(profile.created_at) ?? toDate(identity?.created_at) ?? new Date(0);

  return {
    id: profile.id,
    email,
    name: profile.full_name?.trim() || email.split("@")[0] || "",
    role: roleFromDb(profile.role),
    avatar: profile.avatar_url || undefined,
    createdAt,
    updatedAt: toDate(profile.updated_at) ?? createdAt,
    isActive: true,
    lastLogin: toDate(identity?.last_sign_in_at),
  };
}

const byPosition = <T extends { position?: number | null }>(a: T, b: T) =>
  (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER);

export type QuestionWithOptions = QuestionRow & { options?: OptionRow[] | null };

/** The contract has one option per answer, so every question is single choice. */
export function questionToTaking(row: QuestionWithOptions): TakingQuestion {
  return {
    id: row.id,
    type: QuestionType.SINGLE_CHOICE,
    title: row.text,
    points: row.points ?? 1,
    options: [...(row.options ?? [])].sort(byPosition).map((option) => ({ id: option.id, text: option.text })),
  };
}

export function examToTaking(exam: ExamRow, questions: QuestionWithOptions[]): ExamForTaking {
  const mapped = [...questions].sort(byPosition).map(questionToTaking);

  return {
    id: exam.id,
    title: exam.title,
    description: exam.description ?? "",
    duration: exam.duration_minutes,
    passingScore: exam.passing_score ?? undefined,
    totalPoints: mapped.reduce((sum, q) => sum + q.points, 0),
    questions: mapped,
  };
}

/** Listing view. Fields the contract has no column for get neutral defaults. */
export function examToSummary(exam: ExamRow, questionCount = 0): Exam {
  const createdAt = toDate(exam.created_at) ?? new Date(0);
  const published = exam.is_published ?? true;

  return {
    id: exam.id,
    title: exam.title,
    description: exam.description ?? "",
    courseId: "",
    courseName: "",
    instructorId: "",
    instructorName: "",
    status: published ? ExamStatus.ACTIVE : ExamStatus.DRAFT,
    duration: exam.duration_minutes,
    passingScore: exam.passing_score ?? 0,
    maxAttempts: 1,
    // Listings never carry questions; `questionCount` sizes the array so
    // screens that show `questions.length` stay correct without the content.
    questions: new Array(questionCount).fill(null).map((_, i) => ({
      id: `${exam.id}-q${i + 1}`,
      type: QuestionType.SINGLE_CHOICE,
      title: "",
      points: 1,
      difficulty: "medium" as const,
    })),
    totalPoints: questionCount,
    shuffleQuestions: false,
    showResults: true,
    restrictToStudents: [],
    startDate: toDate(exam.starts_at),
    endDate: toDate(exam.ends_at),
    createdAt,
    updatedAt: toDate(exam.updated_at) ?? createdAt,
    submissions: 0,
  };
}

/** Some RPCs return one row, some a one-row array (`returns setof`). */
export function firstRow<T>(data: T | T[] | null | undefined): T | undefined {
  if (data === null || data === undefined) return undefined;
  return Array.isArray(data) ? data[0] : data;
}

export function sessionFromRow(row: ExamSessionRow | StartExamSessionResult, fallbackExamId?: string): ExamSession {
  const id = ("session_id" in row && row.session_id) || row.id;
  if (!id) throw new MappingError("The exam session has no id.");

  return {
    id,
    examId: row.exam_id || fallbackExamId || "",
    startedAt: requireDate(row.started_at, "exam_sessions.started_at"),
    deadlineAt: requireDate(row.deadline_at, "exam_sessions.deadline_at"),
    submittedAt: toDate(row.submitted_at),
    serverNow: "server_now" in row ? toDate(row.server_now) : undefined,
  };
}

function percentageOf(score: number, maxScore?: number | null): number {
  // With no max_score the score is taken to be a percentage already.
  const value = maxScore ? (score / maxScore) * 100 : score;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

export interface ResultContext {
  sessionId: string;
  examId: string;
  passingScore?: number | null;
}

/** From the value submit_exam_session returns (an object, or a bare number). */
export function resultFromRpc(data: SubmitExamSessionResult | number, context: ResultContext): ExamResult {
  const payload: SubmitExamSessionResult = typeof data === "number" ? { score: data } : data;
  if (typeof payload?.score !== "number") {
    throw new MappingError("submit_exam_session did not return a numeric score.");
  }

  const percentage = percentageOf(payload.score, payload.max_score);
  const passingScore = context.passingScore ?? undefined;
  const correctCount = payload.correct_count ?? undefined;
  const total = payload.total_questions ?? undefined;

  return {
    sessionId: payload.session_id || context.sessionId,
    examId: payload.exam_id || context.examId,
    score: payload.score,
    maxScore: payload.max_score ?? undefined,
    percentage,
    passed: payload.passed ?? (passingScore !== undefined ? percentage >= passingScore : undefined),
    passingScore,
    correctCount,
    incorrectCount: correctCount !== undefined && total !== undefined ? total - correctCount : undefined,
    submittedAt: toDate(payload.submitted_at),
  };
}

/** From a stored exam_sessions row, e.g. when the results page is reloaded. */
export function resultFromSession(row: ExamSessionRow, passingScore?: number | null): ExamResult | null {
  if (!row.submitted_at || row.score === null) return null;
  return resultFromRpc(
    { score: row.score, submitted_at: row.submitted_at },
    { sessionId: row.id, examId: row.exam_id, passingScore }
  );
}
