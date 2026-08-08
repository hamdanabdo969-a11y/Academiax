import { create } from "zustand";
import { Exam, ExamSubmission, Question } from "@/types";

interface ExamState {
  currentExam: Exam | null;
  currentSubmission: ExamSubmission | null;
  currentQuestionIndex: number;
  answers: Record<string, unknown>;
  flaggedQuestions: string[];
  timeRemaining: number;
  isFullscreen: boolean;

  setCurrentExam: (exam: Exam | null) => void;
  setCurrentSubmission: (submission: ExamSubmission | null) => void;
  setCurrentQuestionIndex: (index: number) => void;
  setAnswer: (questionId: string, value: unknown) => void;
  toggleFlagQuestion: (questionId: string) => void;
  setTimeRemaining: (time: number) => void;
  setIsFullscreen: (fullscreen: boolean) => void;
  resetExam: () => void;
}

export const useExamStore = create<ExamState>()((set) => ({
  currentExam: null,
  currentSubmission: null,
  currentQuestionIndex: 0,
  answers: {},
  flaggedQuestions: [],
  timeRemaining: 0,
  isFullscreen: false,

  setCurrentExam: (exam) => set({ currentExam: exam }),
  setCurrentSubmission: (submission) => set({ currentSubmission: submission }),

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

  setTimeRemaining: (time) => set({ timeRemaining: time }),
  setIsFullscreen: (fullscreen) => set({ isFullscreen: fullscreen }),

  resetExam: () =>
    set({
      currentExam: null,
      currentSubmission: null,
      currentQuestionIndex: 0,
      answers: {},
      flaggedQuestions: [],
      timeRemaining: 0,
      isFullscreen: false,
    }),
}));
