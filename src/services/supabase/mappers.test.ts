import { describe, expect, it } from "vitest"
import { MappingError } from "../mappers"
import { ExamStatus, QuestionType, UserRole } from "@/types"
import {
  examToSummary,
  examToTaking,
  firstRow,
  profileToUser,
  resultFromRpc,
  resultFromSession,
  roleFromDb,
  sessionFromRow,
} from "./mappers"

describe("Unit: services/supabase/mappers.ts", () => {
  describe("roleFromDb", () => {
    it("maps the contract's roles", () => {
      expect(roleFromDb("student")).toBe(UserRole.STUDENT)
      expect(roleFromDb("admin")).toBe(UserRole.SUPER_ADMIN)
      expect(roleFromDb("ADMIN")).toBe(UserRole.SUPER_ADMIN)
      expect(roleFromDb("instructor")).toBe(UserRole.INSTRUCTOR)
    })

    it("falls back to the least privileged role", () => {
      for (const value of ["", null, undefined, "superuser", "service_role"]) {
        expect(roleFromDb(value)).toBe(UserRole.STUDENT)
      }
    })
  })

  describe("profileToUser", () => {
    it("joins the profile with the auth identity and yields real Dates", () => {
      const user = profileToUser(
        { id: "u-1", full_name: "Lina Haddad", role: "admin" },
        { id: "u-1", email: "lina@example.com", created_at: "2026-01-05T10:00:00+00:00", last_sign_in_at: "2026-11-10T08:00:00Z" }
      )

      expect(user).toMatchObject({ id: "u-1", name: "Lina Haddad", email: "lina@example.com", role: UserRole.SUPER_ADMIN })
      expect(user.createdAt).toBeInstanceOf(Date)
      expect(user.updatedAt).toBeInstanceOf(Date)
      expect(user.lastLogin?.toISOString()).toBe("2026-11-10T08:00:00.000Z")
    })

    it("survives a profile with no name and no auth identity", () => {
      const user = profileToUser({ id: "u-2", full_name: null, role: "student", email: "sam@example.com" })
      expect(user.name).toBe("sam")
      expect(() => user.createdAt.toLocaleDateString()).not.toThrow()
    })
  })

  describe("examToTaking", () => {
    const exam = { id: "e-1", title: "Algebra", duration_minutes: 45, passing_score: 60 }
    const questions = [
      { id: "q-2", exam_id: "e-1", text: "Second", position: 2, points: 3, options: [{ id: "o-3", question_id: "q-2", text: "x" }] },
      {
        id: "q-1",
        exam_id: "e-1",
        text: "First",
        position: 1,
        options: [
          { id: "o-2", question_id: "q-1", text: "B", position: 2 },
          { id: "o-1", question_id: "q-1", text: "A", position: 1 },
        ],
      },
    ]

    it("orders questions and options and totals the points", () => {
      const taking = examToTaking(exam, questions)
      expect(taking.questions.map((q) => q.id)).toEqual(["q-1", "q-2"])
      expect(taking.questions[0].options?.map((o) => o.id)).toEqual(["o-1", "o-2"])
      expect(taking.questions[0].type).toBe(QuestionType.SINGLE_CHOICE)
      expect(taking.totalPoints).toBe(4)
      expect(taking.duration).toBe(45)
    })

    it("never emits an answer key, even if a row carries one", () => {
      const leaky = [
        {
          id: "q-1",
          exam_id: "e-1",
          text: "Q",
          correct_option_id: "o-1",
          options: [{ id: "o-1", question_id: "q-1", text: "A", is_correct: true }],
        },
      ]
      const keys = new Set<string>()
      JSON.stringify(examToTaking(exam, leaky as never), (key, value) => (keys.add(key), value))
      expect([...keys].filter((key) => /correct|explanation/i.test(key))).toEqual([])
    })
  })

  describe("examToSummary", () => {
    it("fills fields the contract has no column for", () => {
      const summary = examToSummary({ id: "e-1", title: "Algebra", duration_minutes: 45, is_published: false }, 12)
      expect(summary.status).toBe(ExamStatus.DRAFT)
      expect(summary.questions).toHaveLength(12)
      expect(summary.createdAt).toBeInstanceOf(Date)
    })
  })

  describe("sessionFromRow", () => {
    const row = {
      id: "s-1",
      exam_id: "e-1",
      user_id: "u-1",
      started_at: "2026-11-11T09:30:00+00:00",
      deadline_at: "2026-11-11T10:15:00+00:00",
      submitted_at: null,
      score: null,
    }

    it("maps a table row", () => {
      const session = sessionFromRow(row)
      expect(session.id).toBe("s-1")
      expect(session.deadlineAt.getTime() - session.startedAt.getTime()).toBe(45 * 60_000)
      expect(session.submittedAt).toBeUndefined()
      expect(session.serverNow).toBeUndefined()
    })

    it("accepts the RPC shape with session_id and server_now", () => {
      const session = sessionFromRow({ ...row, id: undefined, session_id: "s-9", server_now: "2026-11-11T09:30:02Z" })
      expect(session.id).toBe("s-9")
      expect(session.serverNow?.toISOString()).toBe("2026-11-11T09:30:02.000Z")
    })

    it("rejects a session with no deadline", () => {
      expect(() => sessionFromRow({ ...row, deadline_at: undefined })).toThrow(MappingError)
    })
  })

  describe("firstRow", () => {
    it("unwraps setof results", () => {
      expect(firstRow([{ a: 1 }])).toEqual({ a: 1 })
      expect(firstRow({ a: 1 })).toEqual({ a: 1 })
      expect(firstRow(null)).toBeUndefined()
    })
  })

  describe("resultFromRpc", () => {
    const context = { sessionId: "s-1", examId: "e-1", passingScore: 60 }

    it("uses the server's numbers as given", () => {
      const result = resultFromRpc(
        { score: 14, max_score: 20, correct_count: 7, total_questions: 10, passed: true, submitted_at: "2026-11-11T10:00:00Z" },
        context
      )
      expect(result).toMatchObject({ score: 14, maxScore: 20, percentage: 70, passed: true, correctCount: 7, incorrectCount: 3 })
      expect(result.submittedAt).toBeInstanceOf(Date)
    })

    it("treats a bare score as a percentage and derives pass/fail", () => {
      expect(resultFromRpc(55, context)).toMatchObject({ percentage: 55, passed: false })
      expect(resultFromRpc({ score: 60 }, context).passed).toBe(true)
    })

    it("leaves pass/fail unknown when nothing defines it", () => {
      const result = resultFromRpc({ score: 80 }, { sessionId: "s-1", examId: "e-1" })
      expect(result.passed).toBeUndefined()
      expect(result.correctCount).toBeUndefined()
    })

    it("rejects a response with no score", () => {
      expect(() => resultFromRpc({} as never, context)).toThrow(MappingError)
    })
  })

  describe("resultFromSession", () => {
    const row = {
      id: "s-1",
      exam_id: "e-1",
      user_id: "u-1",
      started_at: "2026-11-11T09:30:00Z",
      deadline_at: "2026-11-11T10:15:00Z",
      submitted_at: "2026-11-11T10:00:00Z",
      score: 72,
    }

    it("builds a result from a submitted session", () => {
      expect(resultFromSession(row, 60)).toMatchObject({ sessionId: "s-1", percentage: 72, passed: true })
    })

    it("returns null while the session is still open", () => {
      expect(resultFromSession({ ...row, submitted_at: null, score: null })).toBeNull()
    })
  })
})
