import { describe, it, expect, beforeEach } from "vitest"
import { isAnswered, useExamStore } from "./exam-store"
import { QuestionType, type ExamForTaking, type ExamSession } from "@/types"

const exam: ExamForTaking = {
  id: "exam-1",
  title: "Test Exam",
  description: "",
  duration: 60,
  passingScore: 70,
  totalPoints: 10,
  questions: [{ id: "q-1", type: QuestionType.SINGLE_CHOICE, title: "Q1", points: 10, options: [{ id: "o-1", text: "A" }] }],
}

const session = (overrides: Partial<ExamSession> = {}): ExamSession => ({
  id: "s-1",
  examId: "exam-1",
  startedAt: new Date("2026-11-11T09:30:00Z"),
  deadlineAt: new Date("2026-11-11T10:30:00Z"),
  ...overrides,
})

describe("Unit: store/exam-store.ts", () => {
  beforeEach(() => {
    useExamStore.getState().resetExam()
  })

  it("initializes with clean exam state", () => {
    const state = useExamStore.getState()
    expect(state.exam).toBeNull()
    expect(state.session).toBeNull()
    expect(state.currentQuestionIndex).toBe(0)
    expect(state.answers).toEqual({})
    expect(state.flaggedQuestions).toEqual([])
    expect(state.result).toBeNull()
  })

  it("begins an exam with its session and restores saved answers", () => {
    useExamStore.getState().begin(exam, session(), { "q-1": "o-1" })

    const state = useExamStore.getState()
    expect(state.exam?.title).toBe("Test Exam")
    expect(state.session?.id).toBe("s-1")
    expect(state.answers).toEqual({ "q-1": "o-1" })
  })

  it("derives the clock offset from the server time on the session", () => {
    const serverNow = new Date(Date.now() + 5 * 60_000)
    useExamStore.getState().begin(exam, session({ serverNow }))
    expect(Math.abs(useExamStore.getState().clockOffsetMs - 5 * 60_000)).toBeLessThan(1000)

    useExamStore.getState().begin(exam, session())
    expect(useExamStore.getState().clockOffsetMs).toBe(0)
  })

  it("holds no countdown value of its own", () => {
    expect(useExamStore.getState()).not.toHaveProperty("timeRemaining")
  })

  it("navigates question indices", () => {
    useExamStore.getState().setCurrentQuestionIndex(3)
    expect(useExamStore.getState().currentQuestionIndex).toBe(3)
  })

  it("records answers for questions", () => {
    useExamStore.getState().setAnswer("q-1", "option-a")
    useExamStore.getState().setAnswer("q-2", ["opt-1", "opt-2"])
    useExamStore.getState().setAnswer("q-3", "Essay answer")

    const state = useExamStore.getState()
    expect(state.answers["q-1"]).toBe("option-a")
    expect(state.answers["q-2"]).toEqual(["opt-1", "opt-2"])
    expect(state.answers["q-3"]).toBe("Essay answer")
  })

  it("toggles flagged question status on and off", () => {
    useExamStore.getState().toggleFlagQuestion("q-1")
    expect(useExamStore.getState().flaggedQuestions).toContain("q-1")

    useExamStore.getState().toggleFlagQuestion("q-2")
    expect(useExamStore.getState().flaggedQuestions).toEqual(["q-1", "q-2"])

    useExamStore.getState().toggleFlagQuestion("q-1")
    expect(useExamStore.getState().flaggedQuestions).toEqual(["q-2"])
  })

  it("keeps only the result once the exam is finished", () => {
    useExamStore.getState().begin(exam, session(), { "q-1": "o-1" })
    useExamStore.getState().finish({ sessionId: "s-1", examId: "exam-1", score: 10, percentage: 100, passed: true })

    const state = useExamStore.getState()
    expect(state.result?.percentage).toBe(100)
    expect(state.session).toBeNull()
    expect(state.answers).toEqual({})
  })

  it("resets all exam state on resetExam", () => {
    useExamStore.getState().begin(exam, session())
    useExamStore.getState().setAnswer("q-1", "ans")
    useExamStore.getState().toggleFlagQuestion("q-1")

    useExamStore.getState().resetExam()

    const state = useExamStore.getState()
    expect(state.exam).toBeNull()
    expect(state.answers).toEqual({})
    expect(state.flaggedQuestions).toEqual([])
  })

  it("treats empty strings and empty lists as unanswered", () => {
    expect(isAnswered("o-1")).toBe(true)
    expect(isAnswered(["o-1"])).toBe(true)
    expect(isAnswered("")).toBe(false)
    expect(isAnswered("   ")).toBe(false)
    expect(isAnswered([])).toBe(false)
    expect(isAnswered(undefined)).toBe(false)
  })
})
