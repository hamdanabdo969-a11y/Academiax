import { mockExams } from "@/mocks/data/exams";
import { mockQuestions } from "@/mocks/data/questions";
import {
  QuestionType,
  type AnswerValue,
  type ExamForTaking,
  type ExamResult,
  type ExamSession,
  type Question,
  type TakingQuestion,
} from "@/types";
import { ServiceError } from "./errors";
import { toDate } from "./mappers";
import type { ExamSessionService, ResultService } from "./types";

/**
 * Mock exam sessions. This file plays the part of the database and its RPCs:
 * it owns the start time, the deadline, the saved answers and the scoring, and
 * it is the only code in the app that reads an answer key during an exam.
 * State is kept in localStorage so a reload resumes the session, exactly as
 * it will against Supabase.
 */

const STORAGE_KEY = "examflow-mock-exam-sessions";
const USER_KEY = "examflow-mock-session";
/** Saves that arrive just after the deadline (clock drift, slow request) still count. */
const GRACE_MS = 2000;

interface StoredSession {
  id: string;
  examId: string;
  userId: string;
  startedAt: string;
  deadlineAt: string;
  submittedAt?: string;
  answers: Record<string, AnswerValue>;
  result?: StoredResult;
}

type StoredResult = Omit<ExamResult, "submittedAt"> & { submittedAt: string };

let memory: StoredSession[] = [];

const storage = () => (typeof window === "undefined" ? null : window.localStorage);
const delay = (ms = 250) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const currentUserId = () => storage()?.getItem(USER_KEY) || "anonymous";

function read(): StoredSession[] {
  const store = storage();
  // The in-memory copy is only for environments with no storage at all;
  // where storage exists it is the single source, so clearing it clears this.
  if (!store) return memory;
  try {
    const raw = store.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession[]) : [];
  } catch {
    return memory;
  }
}

function write(sessions: StoredSession[]): void {
  memory = sessions;
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Storage full or blocked: the in-memory copy still serves this tab.
  }
}

/** Same selection the mock exam detail uses: the first five bank questions. */
const questionsFor = (): Question[] => mockQuestions.slice(0, 5);

/** Copies only the fields a student may see. Keys are left behind by construction. */
function withoutKeys(question: Question): TakingQuestion {
  return {
    id: question.id,
    type: question.type,
    title: question.title,
    description: question.description,
    points: question.points,
    options: question.options?.map(({ id, text }) => ({ id, text })),
  };
}

const toSession = (stored: StoredSession): ExamSession => ({
  id: stored.id,
  examId: stored.examId,
  startedAt: new Date(stored.startedAt),
  deadlineAt: new Date(stored.deadlineAt),
  submittedAt: toDate(stored.submittedAt),
  serverNow: new Date(),
});

const toResult = (stored: StoredResult): ExamResult => ({ ...stored, submittedAt: toDate(stored.submittedAt) });

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));
const normalize = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

/** True, false, or null when the question needs a human (essay, coding, uploads). */
function isCorrect(question: Question, answer: AnswerValue | undefined): boolean | null {
  switch (question.type) {
    case QuestionType.SINGLE_CHOICE:
    case QuestionType.TRUE_FALSE: {
      const correct = question.options?.find((option) => option.isCorrect)?.id;
      return correct ? answer === correct : null;
    }
    case QuestionType.MULTIPLE_CHOICE: {
      const correct = question.options?.filter((option) => option.isCorrect).map((option) => option.id) ?? [];
      return sameSet(correct, Array.isArray(answer) ? answer : []);
    }
    case QuestionType.SHORT_ANSWER: {
      const accepted = [question.correctAnswer, ...(question.acceptableAnswers ?? [])]
        .flat()
        .filter((value): value is string => typeof value === "string")
        .map(normalize);
      return accepted.length ? typeof answer === "string" && accepted.includes(normalize(answer)) : null;
    }
    default:
      return null;
  }
}

function score(stored: StoredSession): StoredResult {
  const exam = mockExams.find((e) => e.id === stored.examId);
  let earned = 0;
  let maxScore = 0;
  let correctCount = 0;
  let gradable = 0;

  for (const question of questionsFor()) {
    const verdict = isCorrect(question, stored.answers[question.id]);
    if (verdict === null) continue;
    gradable += 1;
    maxScore += question.points;
    if (verdict) {
      earned += question.points;
      correctCount += 1;
    }
  }

  const percentage = maxScore ? Math.round((earned / maxScore) * 1000) / 10 : 0;
  const passingScore = exam?.passingScore;

  return {
    sessionId: stored.id,
    examId: stored.examId,
    score: earned,
    maxScore,
    percentage,
    passed: passingScore !== undefined ? percentage >= passingScore : undefined,
    passingScore,
    correctCount,
    incorrectCount: gradable - correctCount,
    submittedAt: new Date().toISOString(),
  };
}

function find(sessionId: string): { sessions: StoredSession[]; session: StoredSession } {
  const sessions = read();
  const session = sessions.find((s) => s.id === sessionId && s.userId === currentUserId());
  if (!session) throw new ServiceError("NOT_FOUND", "Exam session not found.");
  return { sessions, session };
}

const isOpen = (session: StoredSession) =>
  !session.submittedAt && new Date(session.deadlineAt).getTime() > Date.now();

export const mockExamSessionService: ExamSessionService = {
  getExamForTaking: async (examId) => {
    await delay();
    const exam = mockExams.find((e) => e.id === examId);
    if (!exam) return null;

    const questions = questionsFor().map(withoutKeys);
    return {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      duration: exam.duration,
      passingScore: exam.passingScore,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
      questions,
    } satisfies ExamForTaking;
  },

  getActiveSession: async (examId) => {
    await delay(100);
    const active = read().find((s) => s.examId === examId && s.userId === currentUserId() && isOpen(s));
    return active ? toSession(active) : null;
  },

  startSession: async (examId) => {
    await delay();
    const exam = mockExams.find((e) => e.id === examId);
    if (!exam) throw new ServiceError("NOT_FOUND", "Exam not found.");

    const sessions = read();
    const active = sessions.find((s) => s.examId === examId && s.userId === currentUserId() && isOpen(s));
    if (active) return toSession(active);

    const startedAt = new Date();
    const created: StoredSession = {
      id: `session-${startedAt.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      examId,
      userId: currentUserId(),
      startedAt: startedAt.toISOString(),
      deadlineAt: new Date(startedAt.getTime() + exam.duration * 60_000).toISOString(),
      answers: {},
    };
    write([...sessions, created]);
    return toSession(created);
  },

  getAnswers: async (sessionId) => {
    await delay(100);
    return { ...find(sessionId).session.answers };
  },

  saveAnswer: async (sessionId, questionId, value) => {
    await delay(150);
    const { sessions, session } = find(sessionId);
    if (session.submittedAt || new Date(session.deadlineAt).getTime() + GRACE_MS < Date.now()) {
      throw new ServiceError("SESSION_CLOSED", "The exam session has ended.");
    }
    session.answers = { ...session.answers, [questionId]: value };
    write(sessions);
  },

  submitSession: async (sessionId) => {
    await delay(400);
    const { sessions, session } = find(sessionId);
    // Submitting twice returns the first result instead of scoring again.
    if (!session.result) {
      session.result = score(session);
      session.submittedAt = session.result.submittedAt;
      write(sessions);
    }
    return toResult(session.result);
  },
};

export const mockResultService: ResultService = {
  getResult: async (sessionId) => {
    await delay(150);
    const session = read().find((s) => s.id === sessionId && s.userId === currentUserId());
    return session?.result ? toResult(session.result) : null;
  },

  getLatestResult: async (examId) => {
    await delay(150);
    const submitted = read()
      .filter((s) => s.examId === examId && s.userId === currentUserId() && s.result)
      .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
    return submitted[0]?.result ? toResult(submitted[0].result) : null;
  },
};
