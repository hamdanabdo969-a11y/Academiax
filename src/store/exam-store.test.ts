import { describe, it, expect, beforeEach } from "vitest"
import { useExamStore } from "./exam-store"
import { ExamStatus, Exam, ExamSubmission, SubmissionStatus } from "@/types"

describe("Unit: store/exam-store.ts", () => {
  beforeEach(() => {
    useExamStore.getState().resetExam()
  })

  it("initializes with clean exam state", () => {
    const state = useExamStore.getState()
    expect(state.currentExam).toBeNull()
    expect(state.currentSubmission).toBeNull()
    expect(state.currentQuestionIndex).toBe(0)
    expect(state.answers).toEqual({})
    expect(state.flaggedQuestions).toEqual([])
    expect(state.timeRemaining).toBe(0)
    expect(state.isFullscreen).toBe(false)
  })

  it("sets current exam and submission", () => {
    const mockExam: Exam = {
      id: "exam-1",
      title: "Test Exam",
      description: "Test Desc",
      courseId: "course-1",
      courseName: "CS101",
      instructorId: "inst-1",
      instructorName: "Dr. Smith",
      status: ExamStatus.ACTIVE,
      duration: 60,
      passingScore: 70,
      maxAttempts: 1,
      questions: [],
      totalPoints: 100,
      shuffleQuestions: false,
      showResults: true,
      restrictToStudents: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      submissions: 0,
    }

    useExamStore.getState().setCurrentExam(mockExam)
    expect(useExamStore.getState().currentExam?.title).toBe("Test Exam")

    const mockSubmission: ExamSubmission = {
      id: "sub-1",
      examId: "exam-1",
      examTitle: "Test Exam",
      studentId: "s-1",
      studentName: "Student",
      courseId: "course-1",
      courseName: "CS101",
      startedAt: new Date(),
      status: SubmissionStatus.IN_PROGRESS,
      answers: [],
    }

    useExamStore.getState().setCurrentSubmission(mockSubmission)
    expect(useExamStore.getState().currentSubmission?.id).toBe("sub-1")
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

  it("updates countdown timer and fullscreen flag", () => {
    useExamStore.getState().setTimeRemaining(3600)
    expect(useExamStore.getState().timeRemaining).toBe(3600)

    useExamStore.getState().setIsFullscreen(true)
    expect(useExamStore.getState().isFullscreen).toBe(true)
  })

  it("resets all exam state on resetExam", () => {
    useExamStore.getState().setAnswer("q-1", "ans")
    useExamStore.getState().toggleFlagQuestion("q-1")
    useExamStore.getState().setTimeRemaining(500)
    useExamStore.getState().setIsFullscreen(true)

    useExamStore.getState().resetExam()

    const state = useExamStore.getState()
    expect(state.answers).toEqual({})
    expect(state.flaggedQuestions).toEqual([])
    expect(state.timeRemaining).toBe(0)
    expect(state.isFullscreen).toBe(false)
  })
})
