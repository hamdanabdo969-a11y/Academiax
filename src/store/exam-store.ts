import { create } from "zustand";
import { clockOffsetMs } from "@/lib/exam-time";
import type { AnswerValue, ExamForTaking, ExamResult, ExamSession } from "@/types";

/**
 * What the exam screens share while a student moves between the question,
 * review and result pages. It is a cache of server state, not the source of
 * it: after a reload it starts empty and is rebuilt from the session service.
 * It holds no timer value -- remaining time is derived from `session.deadlineAt`.
 */
interface ExamState {
  exam: ExamForTaking | null;
  session: ExamSession | null;
  /** Add to Date.now() to get server time. */
  clockOffsetMs: number;
  currentQuestionIndex: number;
  answers: Record<string, AnswerValue>;
  flaggedQuestions: string[];
  result: ExamResult | null;

  /** Loads an exam with its session and the answers already saved for it. */
  begin: (exam: ExamForTaking, session: ExamSession, savedAnswers?: Record<string, AnswerValue>) => void;
  setCurrentQuestionIndex: (index: number) => void;
  setAnswer: (questionId: string, value: AnswerValue) => void;
  toggleFlagQuestion: (questionId: string) => void;
  /** Records the server's result and ends the session locally. */
  finish: (result: ExamResult) => void;
  resetExam: () => void;
}

const initialState = {
  exam: null,
  session: null,
  clockOffsetMs: 0,
  currentQuestionIndex: 0,
  answers: {},
  flaggedQuestions: [],
  result: null,
};

export const useExamStore = create<ExamState>()((set) => ({
  ...initialState,

  begin: (exam, session, savedAnswers = {}) =>
    set({
      ...initialState,
      exam,
      session,
      clockOffsetMs: clockOffsetMs(session.serverNow),
      answers: { ...savedAnswers },
    }),

  setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index }),

  setAnswer: (questionId, value) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: value },
    })),

  toggleFlagQuestion: (questionId) =>
    set((state) => ({
      flaggedQuestions: state.flaggedQuestions.includes(questionId)
        ? state.flaggedQuestions.filter((id) => id !== questionId)
        : [...state.flaggedQuestions, questionId],
    })),

  finish: (result) => set({ ...initialState, result }),

  resetExam: () => set({ ...initialState }),
}));

/** An answer counts as given when it is a non-empty string or a non-empty list. */
export function isAnswered(value: AnswerValue | undefined): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}
