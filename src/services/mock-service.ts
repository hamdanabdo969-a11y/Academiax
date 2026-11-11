import { mockUsers } from "@/mocks/data/users";
import { mockOrganizations } from "@/mocks/data/organizations";
import { mockCourses } from "@/mocks/data/courses";
import { mockExams } from "@/mocks/data/exams";
import { mockQuestions } from "@/mocks/data/questions";
import { mockSubmissions } from "@/mocks/data/submissions";
import { mockAnalyticsData } from "@/mocks/data/analytics";
import { mockNotifications } from "@/mocks/data/notifications";
import { mockCertificates } from "@/mocks/data/certificates";
import { mockTickets } from "@/mocks/data/support";
import { mockAuditLogs } from "@/mocks/data/audit-logs";
import { mockPayments } from "@/mocks/data/payments";
import { ExamStatus, SubmissionStatus, User, UserRole, Organization, Course, Exam, Question, ExamSubmission, Notification, Certificate, AnalyticsData, SupportTicket, AuditLog, Payment, PaginationState } from "@/types";
import { sanitizeInput, sanitizeObject } from "@/lib/security";
import { AuthError } from "./errors";
import { mockExamSessionService, mockResultService } from "./mock-sessions";
import type {
  AiService,
  AuthChange,
  AnalyticsService,
  AuditService,
  AuthService,
  CertificateService,
  CourseService,
  ExamService,
  NotificationService,
  OrganizationService,
  PaymentService,
  QuestionService,
  Services,
  SubmissionService,
  SupportService,
  UserService,
} from "./types";

/**
 * Mock adapter: the in-memory implementation of the service seam. Application
 * code must import from `@/services`, not from this file.
 */

function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function paginate<T>(data: T[], page: number, pageSize: number): { data: T[]; total: number; totalPages: number } {
  const total = data.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const items = data.slice(start, start + pageSize);
  return { data: items, total, totalPages };
}

function filterBySearch<T extends object>(data: T[], search: string, fields: (keyof T)[]): T[] {
  if (!search) return data;
  const q = sanitizeInput(search).toLowerCase();
  return data.filter((item) => fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q)));
}

// ===================== AUTH =====================
// Demo behaviour, mock mode only: any password is accepted for a known email.
// The signed-in user's id is kept in localStorage so a reload restores the
// session the way Supabase Auth does. Accounts created by signUp live in
// memory and disappear on reload.
const MOCK_SESSION_KEY = "examflow-mock-session";
const registeredUsers: User[] = [];
const authListeners = new Set<(change: AuthChange) => void>();

const storage = () => (typeof window === "undefined" ? null : window.localStorage);
const findMockUser = (predicate: (user: User) => boolean) =>
  mockUsers.find(predicate) || registeredUsers.find(predicate) || null;
const emit = (change: AuthChange) => authListeners.forEach((listener) => listener(change));

export const authService: AuthService = {
  signIn: async (email) => {
    await delay(500);
    const cleanEmail = sanitizeInput(email).toLowerCase();
    const user = findMockUser((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) throw new AuthError("INVALID_CREDENTIALS");
    storage()?.setItem(MOCK_SESSION_KEY, user.id);
    return user;
  },

  signUp: async (data) => {
    await delay(500);
    const email = sanitizeInput(data.email).toLowerCase();
    if (findMockUser((u) => u.email.toLowerCase() === email)) throw new AuthError("EMAIL_TAKEN");
    if (data.password.length < 8) throw new AuthError("WEAK_PASSWORD");

    const user: User = {
      id: `user-${Date.now()}`,
      email,
      name: sanitizeInput(data.name),
      role: UserRole.STUDENT,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
    };
    registeredUsers.push(user);
    storage()?.setItem(MOCK_SESSION_KEY, user.id);
    return { user, needsEmailConfirmation: false };
  },

  signOut: async () => {
    storage()?.removeItem(MOCK_SESSION_KEY);
    emit({ type: "SIGNED_OUT" });
  },

  getCurrentUser: async () => {
    const id = storage()?.getItem(MOCK_SESSION_KEY);
    return id ? findMockUser((u) => u.id === id) : null;
  },

  onAuthChange: (listener) => {
    authListeners.add(listener);
    return () => authListeners.delete(listener);
  },

  requestPasswordReset: async () => {
    await delay(500);
  },

  updatePassword: async (password) => {
    await delay(300);
    if (password.length < 8) throw new AuthError("WEAK_PASSWORD");
  },
};

// ===================== USERS =====================
export const userService: UserService = {
  getUsers: async (params?: { page?: number; pageSize?: number; search?: string; role?: string }): Promise<{ data: User[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockUsers];
    if (params?.search) {
      filtered = filterBySearch(filtered, params.search, ["name", "email"]);
    }
    if (params?.role) {
      filtered = filtered.filter((u) => u.role === params.role);
    }
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },

  getUserById: async (id: string): Promise<User | undefined> => {
    await delay();
    return mockUsers.find((u) => u.id === id);
  },

  getInstructors: async (): Promise<User[]> => {
    await delay();
    return mockUsers.filter((u) => u.role === UserRole.INSTRUCTOR || u.role === UserRole.ASSISTANT_INSTRUCTOR);
  },

  getStudents: async (): Promise<User[]> => {
    await delay();
    return mockUsers.filter((u) => u.role === UserRole.STUDENT);
  },
};

// ===================== ORGANIZATIONS =====================
export const organizationService: OrganizationService = {
  getOrganizations: async (params?: { page?: number; pageSize?: number; search?: string }): Promise<{ data: Organization[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockOrganizations];
    if (params?.search) {
      filtered = filterBySearch(filtered, params.search, ["name", "slug"]);
    }
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },

  getOrganizationById: async (id: string): Promise<Organization | undefined> => {
    await delay();
    return mockOrganizations.find((o) => o.id === id);
  },
};

// ===================== COURSES =====================
export const courseService: CourseService = {
  getCourses: async (params?: { page?: number; pageSize?: number; search?: string; instructorId?: string; organizationId?: string }): Promise<{ data: Course[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockCourses];
    if (params?.search) filtered = filterBySearch(filtered, params.search, ["title", "code", "description"]);
    if (params?.instructorId) filtered = filtered.filter((c) => c.instructorId === params.instructorId);
    if (params?.organizationId) filtered = filtered.filter((c) => c.organizationId === params.organizationId);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },

  getCourseById: async (id: string): Promise<Course | undefined> => {
    await delay();
    return mockCourses.find((c) => c.id === id);
  },

  getStudentCourses: async (studentId: string): Promise<Course[]> => {
    await delay();
    return mockCourses.filter((c) => c.status === "published").slice(0, 4);
  },
};

// ===================== EXAMS =====================
export const examService: ExamService = {
  getExams: async (params?: { page?: number; pageSize?: number; search?: string; courseId?: string; instructorId?: string; status?: string }): Promise<{ data: Exam[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockExams];
    if (params?.search) filtered = filterBySearch(filtered, params.search, ["title", "description"]);
    if (params?.courseId) filtered = filtered.filter((e) => e.courseId === params.courseId);
    if (params?.instructorId) filtered = filtered.filter((e) => e.instructorId === params.instructorId);
    if (params?.status) filtered = filtered.filter((e) => e.status === params.status);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },

  getExamById: async (id: string): Promise<Exam | undefined> => {
    await delay();
    const exam = mockExams.find((e) => e.id === id);
    if (exam) {
      return { ...exam, questions: mockQuestions.slice(0, 5) };
    }
    return undefined;
  },

  getStudentExams: async (studentId: string): Promise<Exam[]> => {
    await delay();
    return mockExams.filter((e) => e.status === "ACTIVE" || e.status === "SCHEDULED").slice(0, 3);
  },

  createExam: async (data: Partial<Exam>): Promise<Exam> => {
    await delay(500);
    const newExam: Exam = {
      id: `exam-${Date.now()}`,
      title: sanitizeInput(data.title || ""),
      description: sanitizeInput(data.description || ""),
      courseId: data.courseId || "",
      courseName: sanitizeInput(data.courseName || ""),
      instructorId: data.instructorId || "",
      instructorName: sanitizeInput(data.instructorName || ""),
      status: ExamStatus.DRAFT,
      duration: data.duration || 60,
      passingScore: data.passingScore || 60,
      maxAttempts: data.maxAttempts || 1,
      questions: sanitizeObject(data.questions || []),
      totalPoints: data.totalPoints || 0,
      shuffleQuestions: data.shuffleQuestions || false,
      showResults: data.showResults || true,
      restrictToStudents: data.restrictToStudents || [],
      createdAt: new Date(),
      updatedAt: new Date(),
      submissions: 0,
    };
    return newExam;
  },
};

// ===================== QUESTIONS =====================
export const questionService: QuestionService = {
  getQuestions: async (params?: { page?: number; pageSize?: number; search?: string; type?: string }): Promise<{ data: Question[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockQuestions];
    if (params?.search) filtered = filterBySearch(filtered, params.search, ["title", "description", "tags"]);
    if (params?.type) filtered = filtered.filter((q) => q.type === params.type);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },
};

// ===================== SUBMISSIONS =====================
export const submissionService: SubmissionService = {
  getSubmissions: async (params?: { page?: number; pageSize?: number; examId?: string; studentId?: string; status?: string }): Promise<{ data: ExamSubmission[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockSubmissions];
    if (params?.examId) filtered = filtered.filter((s) => s.examId === params.examId);
    if (params?.studentId) filtered = filtered.filter((s) => s.studentId === params.studentId);
    if (params?.status) filtered = filtered.filter((s) => s.status === params.status);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },

  getSubmissionById: async (id: string): Promise<ExamSubmission | undefined> => {
    await delay();
    return mockSubmissions.find((s) => s.id === id);
  },

  submitExam: async (data: Partial<ExamSubmission>): Promise<ExamSubmission> => {
    await delay(800);
    const newSubmission: ExamSubmission = {
      id: `sub-${Date.now()}`,
      examId: data.examId || "",
      examTitle: sanitizeInput(data.examTitle || ""),
      studentId: data.studentId || "",
      studentName: sanitizeInput(data.studentName || ""),
      courseId: data.courseId || "",
      courseName: sanitizeInput(data.courseName || ""),
      startedAt: data.startedAt || new Date(),
      submittedAt: new Date(),
      status: SubmissionStatus.SUBMITTED,
      answers: sanitizeObject(data.answers || []),
      timeSpent: data.timeSpent || 0,
      flaggedQuestions: data.flaggedQuestions || [],
    };
    return newSubmission;
  },
};

// ===================== ANALYTICS =====================
export const analyticsService: AnalyticsService = {
  getDashboardAnalytics: async (): Promise<AnalyticsData> => {
    await delay(500);
    return mockAnalyticsData;
  },

  getStudentPerformance: async () => {
    await delay(300);
    return {
      totalExams: 5,
      completedExams: 4,
      averageScore: 78.5,
      bestScore: 92,
      worstScore: 65,
      recentScores: [
        { exam: "CS101 Midterm", score: 78, date: "2024-05-15" },
        { exam: "Shakespeare Quiz", score: 80, date: "2024-06-01" },
        { exam: "HTML/CSS Assessment", score: 85, date: "2024-06-16" },
      ],
    };
  },

  getCoursePerformance: async () => {
    await delay(300);
    return {
      totalStudents: 45,
      averageScore: 74.2,
      passRate: 82,
      completionRate: 78,
      examBreakdown: [
        { exam: "Midterm", averageScore: 72.5, submissions: 45 },
        { exam: "Final", averageScore: 78.3, submissions: 40 },
        { exam: "Quiz 1", averageScore: 81.2, submissions: 42 },
      ],
    };
  },
};

// ===================== NOTIFICATIONS =====================
export const notificationService: NotificationService = {
  getNotifications: async (userId: string): Promise<Notification[]> => {
    await delay();
    return mockNotifications.filter((n) => n.userId === userId);
  },

  markAsRead: async (id: string): Promise<void> => {
    await delay(200);
  },

  markAllAsRead: async (userId: string): Promise<void> => {
    await delay(300);
  },
};

// ===================== CERTIFICATES =====================
export const certificateService: CertificateService = {
  getCertificates: async (params?: { page?: number; pageSize?: number; studentId?: string }): Promise<{ data: Certificate[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockCertificates];
    if (params?.studentId) filtered = filtered.filter((c) => c.studentId === params.studentId);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },
};

// ===================== SUPPORT =====================
export const supportService: SupportService = {
  getTickets: async (params?: { page?: number; pageSize?: number; status?: string }): Promise<{ data: SupportTicket[]; pagination: PaginationState }> => {
    await delay();
    let filtered = [...mockTickets];
    if (params?.status) filtered = filtered.filter((t) => t.status === params.status);
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(filtered, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },
};

// ===================== AUDIT LOGS =====================
export const auditService: AuditService = {
  getLogs: async (params?: { page?: number; pageSize?: number }): Promise<{ data: AuditLog[]; pagination: PaginationState }> => {
    await delay();
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(mockAuditLogs, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },
};

// ===================== PAYMENTS =====================
export const paymentService: PaymentService = {
  getPayments: async (params?: { page?: number; pageSize?: number }): Promise<{ data: Payment[]; pagination: PaginationState }> => {
    await delay();
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const { data, total, totalPages } = paginate(mockPayments, page, pageSize);
    return { data, pagination: { page, pageSize, total } };
  },
};

// ===================== AI (placeholder) =====================
// Canned drafts so the UI can be built before the Edge Function exists.
export const aiService: AiService = {
  generateQuestions: async ({ topic, count }) => {
    await delay(600);
    const subject = sanitizeInput(topic) || "the topic";
    return Array.from({ length: Math.max(0, Math.min(count, 10)) }, (_, i) => ({
      text: `Sample question ${i + 1} about ${subject}`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctIndex: i % 4,
    }));
  },
};

export const mockServices: Services = {
  authService,
  userService,
  organizationService,
  courseService,
  examService,
  examSessionService: mockExamSessionService,
  resultService: mockResultService,
  questionService,
  submissionService,
  analyticsService,
  notificationService,
  certificateService,
  supportService,
  auditService,
  paymentService,
  aiService,
};
