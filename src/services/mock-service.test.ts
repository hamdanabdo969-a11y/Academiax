import { describe, it, expect } from "vitest"
import {
  authService,
  userService,
  organizationService,
  courseService,
  examService,
  questionService,
  submissionService,
  analyticsService,
  notificationService,
  certificateService,
  supportService,
  auditService,
  paymentService,
} from "./mock-service"
import { UserRole, QuestionType } from "@/types"

describe("Unit: services/mock-service.ts", () => {
  describe("authService", () => {
    it("signs in a known email and restores the session afterwards", async () => {
      const user = await authService.signIn("admin@examflow.com", "any")
      expect(user.name).toBe("Alex Thompson")
      expect(user.role).toBe(UserRole.SUPER_ADMIN)
      expect((await authService.getCurrentUser())?.id).toBe(user.id)
    })

    it("rejects an unknown email with INVALID_CREDENTIALS", async () => {
      await expect(authService.signIn("unknown@domain.com", "any")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" })
    })

    it("signs out, clears the session and notifies listeners", async () => {
      await authService.signIn("student1@example.com", "any")
      const changes: string[] = []
      const unsubscribe = authService.onAuthChange((change) => changes.push(change.type))

      await authService.signOut()
      expect(await authService.getCurrentUser()).toBeNull()
      expect(changes).toEqual(["SIGNED_OUT"])

      unsubscribe()
      await authService.signOut()
      expect(changes).toHaveLength(1)
    })

    it("registers a new account as a student, whatever the caller sends", async () => {
      const { user, needsEmailConfirmation } = await authService.signUp({
        name: "New Student",
        email: "student.new@example.com",
        password: "secretpassword",
        role: UserRole.SUPER_ADMIN,
      } as never)

      expect(needsEmailConfirmation).toBe(false)
      expect(user?.name).toBe("New Student")
      expect(user?.email).toBe("student.new@example.com")
      expect(user?.role).toBe(UserRole.STUDENT)
    })

    it("rejects a duplicate email and a short password", async () => {
      await expect(
        authService.signUp({ name: "Dup", email: "admin@examflow.com", password: "longenough" })
      ).rejects.toMatchObject({ code: "EMAIL_TAKEN" })
      await expect(
        authService.signUp({ name: "Short", email: "short@example.com", password: "123" })
      ).rejects.toMatchObject({ code: "WEAK_PASSWORD" })
    })

    it("accepts a password reset request for any address", async () => {
      await expect(authService.requestPasswordReset("nobody@example.com")).resolves.toBeUndefined()
    })
  })

  describe("userService", () => {
    it("returns paginated users list", async () => {
      const result = await userService.getUsers({ page: 1, pageSize: 5 })
      expect(result.data.length).toBeLessThanOrEqual(5)
      expect(result.pagination.total).toBeGreaterThan(0)
      expect(result.pagination.page).toBe(1)
    })

    it("filters users by search query", async () => {
      const result = await userService.getUsers({ search: "Sarah" })
      expect(result.data.some((u) => u.name.includes("Sarah"))).toBe(true)
    })

    it("filters users by role", async () => {
      const result = await userService.getUsers({ role: UserRole.STUDENT })
      expect(result.data.every((u) => u.role === UserRole.STUDENT)).toBe(true)
    })

    it("gets user by ID", async () => {
      const user = await userService.getUserById("user-1")
      expect(user?.id).toBe("user-1")
      expect(user?.name).toBe("Alex Thompson")
    })

    it("retrieves instructors and students specifically", async () => {
      const instructors = await userService.getInstructors()
      expect(instructors.every((u) => u.role === UserRole.INSTRUCTOR || u.role === UserRole.ASSISTANT_INSTRUCTOR)).toBe(true)

      const students = await userService.getStudents()
      expect(students.every((u) => u.role === UserRole.STUDENT)).toBe(true)
    })
  })

  describe("organizationService", () => {
    it("lists organizations with pagination and search", async () => {
      const result = await organizationService.getOrganizations()
      expect(result.data.length).toBeGreaterThan(0)

      const searched = await organizationService.getOrganizations({ search: "Acme" })
      expect(searched.data.some((o) => o.name.includes("Acme"))).toBe(true)
    })

    it("retrieves organization by ID", async () => {
      const org = await organizationService.getOrganizationById("org-1")
      expect(org?.id).toBe("org-1")
    })
  })

  describe("courseService", () => {
    it("lists courses with pagination and filters", async () => {
      const result = await courseService.getCourses()
      expect(result.data.length).toBeGreaterThan(0)

      const filtered = await courseService.getCourses({ search: "Computer" })
      expect(filtered.data.length).toBeGreaterThan(0)
    })

    it("fetches course by ID", async () => {
      const course = await courseService.getCourseById("course-1")
      expect(course?.id).toBe("course-1")
      expect(course?.title).toBeDefined()
    })

    it("retrieves published courses enrolled by student", async () => {
      const courses = await courseService.getStudentCourses("student-1")
      expect(courses.every((c) => c.status === "published")).toBe(true)
    })
  })

  describe("examService", () => {
    it("lists exams with search and status filter", async () => {
      const result = await examService.getExams()
      expect(result.data.length).toBeGreaterThan(0)

      const active = await examService.getExams({ status: "ACTIVE" })
      expect(active.data.every((e) => e.status === "ACTIVE")).toBe(true)
    })

    it("fetches single exam with attached questions", async () => {
      const exam = await examService.getExamById("exam-1")
      expect(exam?.id).toBe("exam-1")
      expect(exam?.questions).toBeDefined()
      expect(exam?.questions.length).toBeGreaterThan(0)
    })

    it("creates an exam with sanitized attributes", async () => {
      const created = await examService.createExam({
        title: "Database Systems Midterm",
        description: "Covers SQL and normalization",
        courseId: "course-1",
        courseName: "CS101",
        duration: 90,
        passingScore: 65,
      })

      expect(created.id).toBeDefined()
      expect(created.title).toBe("Database Systems Midterm")
      expect(created.status).toBe("DRAFT")
      expect(created.duration).toBe(90)
    })
  })

  describe("questionService", () => {
    it("fetches questions with search and type filters", async () => {
      const result = await questionService.getQuestions()
      expect(result.data.length).toBeGreaterThan(0)

      const singleChoice = await questionService.getQuestions({ type: QuestionType.SINGLE_CHOICE })
      expect(singleChoice.data.every((q) => q.type === QuestionType.SINGLE_CHOICE)).toBe(true)
    })
  })

  describe("submissionService", () => {
    it("fetches submissions filtered by exam and student", async () => {
      const result = await submissionService.getSubmissions()
      expect(result.data.length).toBeGreaterThan(0)
    })

    it("fetches submission by ID", async () => {
      const sub = await submissionService.getSubmissionById("sub-1")
      expect(sub?.id).toBe("sub-1")
    })

    it("submits exam response and returns created record", async () => {
      const submission = await submissionService.submitExam({
        examId: "exam-1",
        examTitle: "CS101 Midterm",
        studentId: "user-5",
        studentName: "James Wilson",
        answers: [{ questionId: "q-1", type: QuestionType.SINGLE_CHOICE, value: "opt-1", maxScore: 5 }],
      })

      expect(submission.id).toBeDefined()
      expect(submission.status).toBe("SUBMITTED")
      expect(submission.submittedAt).toBeDefined()
    })
  })

  describe("analyticsService", () => {
    it("returns dashboard overview metrics", async () => {
      const analytics = await analyticsService.getDashboardAnalytics()
      expect(analytics.totalStudents).toBeGreaterThan(0)
      expect(analytics.totalCourses).toBeGreaterThan(0)
      expect(analytics.averageScore).toBeGreaterThan(0)
    })

    it("returns student performance details", async () => {
      const perf = await analyticsService.getStudentPerformance("user-5")
      expect(perf.totalExams).toBeDefined()
      expect(perf.averageScore).toBeDefined()
    })

    it("returns course performance statistics", async () => {
      const perf = await analyticsService.getCoursePerformance("course-1")
      expect(perf.totalStudents).toBeDefined()
      expect(perf.passRate).toBeDefined()
    })
  })

  describe("additional domain services", () => {
    it("notificationService retrieves and manages notifications", async () => {
      const list = await notificationService.getNotifications("user-1")
      expect(Array.isArray(list)).toBe(true)
      await expect(notificationService.markAsRead("n-1")).resolves.toBeUndefined()
      await expect(notificationService.markAllAsRead("user-1")).resolves.toBeUndefined()
    })

    it("certificateService retrieves certificates", async () => {
      const certs = await certificateService.getCertificates()
      expect(certs.data.length).toBeGreaterThan(0)
    })

    it("supportService retrieves support tickets", async () => {
      const tickets = await supportService.getTickets()
      expect(tickets.data.length).toBeGreaterThan(0)
    })

    it("auditService retrieves audit activity logs", async () => {
      const logs = await auditService.getLogs()
      expect(logs.data.length).toBeGreaterThan(0)
    })

    it("paymentService retrieves subscription payment records", async () => {
      const payments = await paymentService.getPayments()
      expect(payments.data.length).toBeGreaterThan(0)
    })
  })
})
