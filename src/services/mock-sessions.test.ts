import { beforeEach, describe, expect, it, vi, afterEach } from "vitest"
import { mockExamSessionService as sessions, mockResultService as results } from "./mock-sessions"
import { mockExams } from "@/mocks/data/exams"
import { mockQuestions } from "@/mocks/data/questions"

const EXAM_ID = mockExams[0].id

// The mock's answer key, used here only to build right and wrong answers.
const correctOption = (questionId: string) =>
  mockQuestions.find((q) => q.id === questionId)!.options!.find((o) => o.isCorrect)!.id

describe("Unit: services/mock-sessions.ts", () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem("examflow-mock-session", "user-9")
  })

  afterEach(() => vi.useRealTimers())

  describe("getExamForTaking", () => {
    it("returns questions and options with no answer keys anywhere", async () => {
      const exam = await sessions.getExamForTaking(EXAM_ID)

      expect(exam?.questions.length).toBeGreaterThan(0)
      expect(exam?.questions.some((q) => (q.options?.length ?? 0) > 0)).toBe(true)
      // Property names, not text: a question may legitimately say "explanation".
      const keys = new Set<string>()
      JSON.stringify(exam, (key, value) => (keys.add(key), value))
      for (const forbidden of ["isCorrect", "correctAnswer", "acceptableAnswers", "explanation", "matchingPairs", "blanks"]) {
        expect(keys.has(forbidden)).toBe(false)
      }
    })

    it("returns null for an unknown exam", async () => {
      expect(await sessions.getExamForTaking("nope")).toBeNull()
    })
  })

  describe("startSession", () => {
    it("sets start and deadline from the exam duration", async () => {
      const session = await sessions.startSession(EXAM_ID)
      const minutes = (session.deadlineAt.getTime() - session.startedAt.getTime()) / 60_000

      expect(minutes).toBe(mockExams[0].duration)
      expect(session.serverNow).toBeInstanceOf(Date)
    })

    it("resumes the open session instead of starting a second one", async () => {
      const first = await sessions.startSession(EXAM_ID)
      const again = await sessions.startSession(EXAM_ID)

      expect(again.id).toBe(first.id)
      expect(again.deadlineAt).toEqual(first.deadlineAt)
      expect((await sessions.getActiveSession(EXAM_ID))?.id).toBe(first.id)
    })

    it("keeps one user's session invisible to another", async () => {
      const mine = await sessions.startSession(EXAM_ID)
      window.localStorage.setItem("examflow-mock-session", "someone-else")

      expect(await sessions.getActiveSession(EXAM_ID)).toBeNull()
      await expect(sessions.getAnswers(mine.id)).rejects.toMatchObject({ code: "NOT_FOUND" })
    })
  })

  describe("saveAnswer", () => {
    it("stores answers so they survive a reload", async () => {
      const session = await sessions.startSession(EXAM_ID)
      await sessions.saveAnswer(session.id, "q-2", "opt-7")
      await sessions.saveAnswer(session.id, "q-2", "opt-6")
      await sessions.saveAnswer(session.id, "q-1", ["opt-1", "opt-3"])

      expect(await sessions.getAnswers(session.id)).toEqual({ "q-2": "opt-6", "q-1": ["opt-1", "opt-3"] })
    })

    it("refuses to save after the deadline", async () => {
      const session = await sessions.startSession(EXAM_ID)

      vi.useFakeTimers({ now: session.deadlineAt.getTime() + 60_000 })
      const attempt = sessions.saveAnswer(session.id, "q-2", "opt-7")
      const assertion = expect(attempt).rejects.toMatchObject({ code: "SESSION_CLOSED" })
      await vi.runAllTimersAsync()
      await assertion
    })
  })

  describe("submitSession", () => {
    it("scores on the service side from the saved answers", async () => {
      const session = await sessions.startSession(EXAM_ID)
      await sessions.saveAnswer(session.id, "q-2", correctOption("q-2"))
      await sessions.saveAnswer(session.id, "q-3", "opt-10") // wrong: the key is opt-11

      const result = await sessions.submitSession(session.id)

      expect(result.sessionId).toBe(session.id)
      expect(result.correctCount).toBe(1)
      expect(result.score).toBe(10)
      expect(result.maxScore).toBeGreaterThan(result.score)
      expect(result.percentage).toBeGreaterThan(0)
      expect(result.percentage).toBeLessThan(100)
      expect(result.submittedAt).toBeInstanceOf(Date)
    })

    it("scores an untouched exam as zero, not as a fixed number", async () => {
      const session = await sessions.startSession(EXAM_ID)
      const result = await sessions.submitSession(session.id)

      expect(result.percentage).toBe(0)
      expect(result.passed).toBe(false)
    })

    it("returns the same result when submitted twice", async () => {
      const session = await sessions.startSession(EXAM_ID)
      await sessions.saveAnswer(session.id, "q-2", correctOption("q-2"))

      const first = await sessions.submitSession(session.id)
      const second = await sessions.submitSession(session.id)

      expect(second).toEqual(first)
    })

    it("closes the session: no more saves, and a new start is a new session", async () => {
      const session = await sessions.startSession(EXAM_ID)
      await sessions.submitSession(session.id)

      await expect(sessions.saveAnswer(session.id, "q-2", "opt-7")).rejects.toMatchObject({ code: "SESSION_CLOSED" })
      expect(await sessions.getActiveSession(EXAM_ID)).toBeNull()
      expect((await sessions.startSession(EXAM_ID)).id).not.toBe(session.id)
    })
  })

  describe("resultService", () => {
    it("has no result until the session is submitted", async () => {
      const session = await sessions.startSession(EXAM_ID)
      expect(await results.getResult(session.id)).toBeNull()
      expect(await results.getLatestResult(EXAM_ID)).toBeNull()

      const submitted = await sessions.submitSession(session.id)
      expect(await results.getResult(session.id)).toEqual(submitted)
      expect((await results.getLatestResult(EXAM_ID))?.sessionId).toBe(session.id)
    })
  })
})
