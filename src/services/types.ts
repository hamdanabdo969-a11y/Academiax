import type {
  AnalyticsData,
  AnswerValue,
  AuditLog,
  Certificate,
  Course,
  Exam,
  ExamForTaking,
  ExamResult,
  ExamSession,
  ExamSubmission,
  Notification,
  Organization,
  PaginationState,
  Payment,
  Question,
  SupportTicket,
  User,
} from "@/types";

/**
 * The service seam. Pages, components and stores depend on these interfaces
 * (through `@/services`) and never on an adapter or on mock data. Each adapter
 * -- `mock-service.ts` and `supabase/` -- implements all of them.
 */

export interface Paginated<T> {
  data: T[];
  pagination: PaginationState;
}

export interface PageParams {
  page?: number;
  pageSize?: number;
}

export type AuthChange =
  /** The session ended: the user signed out, or the token expired and could not be refreshed. */
  | { type: "SIGNED_OUT" }
  /** A session started or its user changed (sign-in in another tab, profile update). */
  | { type: "SIGNED_IN"; user: User }
  /** The user arrived from a password-recovery email and may now set a new password. */
  | { type: "PASSWORD_RECOVERY" };

export interface SignUpResult {
  /** Null when the account exists but must confirm its email before signing in. */
  user: User | null;
  needsEmailConfirmation: boolean;
}

/** All methods reject with `AuthError` (see ./errors) on failure. */
export interface AuthService {
  signIn(email: string, password: string): Promise<User>;
  /** New accounts are always students; a role is never accepted from the client. */
  signUp(data: { name: string; email: string; password: string }): Promise<SignUpResult>;
  signOut(): Promise<void>;
  /** Restores the session on load. Resolves to null when nobody is signed in. */
  getCurrentUser(): Promise<User | null>;
  /** Subscribes to session changes. Returns the unsubscribe function. */
  onAuthChange(listener: (change: AuthChange) => void): () => void;
  /** Always resolves, whether or not the address has an account. */
  requestPasswordReset(email: string): Promise<void>;
  /** Sets a new password for the signed-in (or recovering) user. */
  updatePassword(password: string): Promise<void>;
}

export interface UserService {
  getUsers(params?: PageParams & { search?: string; role?: string }): Promise<Paginated<User>>;
  getUserById(id: string): Promise<User | undefined>;
  getInstructors(): Promise<User[]>;
  getStudents(): Promise<User[]>;
}

export interface OrganizationService {
  getOrganizations(params?: PageParams & { search?: string }): Promise<Paginated<Organization>>;
  getOrganizationById(id: string): Promise<Organization | undefined>;
}

export interface CourseService {
  getCourses(
    params?: PageParams & { search?: string; instructorId?: string; organizationId?: string }
  ): Promise<Paginated<Course>>;
  getCourseById(id: string): Promise<Course | undefined>;
  getStudentCourses(studentId: string): Promise<Course[]>;
}

/** Authoring and listing. Returns answer keys, so it is for staff screens only. */
export interface ExamService {
  getExams(
    params?: PageParams & { search?: string; courseId?: string; instructorId?: string; status?: string }
  ): Promise<Paginated<Exam>>;
  getExamById(id: string): Promise<Exam | undefined>;
  getStudentExams(studentId: string): Promise<Exam[]>;
  createExam(data: Partial<Exam>): Promise<Exam>;
}

/**
 * Sitting an exam. The server owns the clock, the stored answers and the
 * score; the browser only displays them. Methods reject with `ServiceError`.
 */
export interface ExamSessionService {
  /** The exam as a student may see it: questions and options, never answer keys. */
  getExamForTaking(examId: string): Promise<ExamForTaking | null>;
  /** The caller's unfinished session for this exam, if one is still open. */
  getActiveSession(examId: string): Promise<ExamSession | null>;
  /**
   * Starts a session, or returns the one already in progress. The server sets
   * `startedAt` and `deadlineAt`; the countdown is computed from `deadlineAt`.
   */
  startSession(examId: string): Promise<ExamSession>;
  /** Answers saved so far, keyed by question id, for restoring after a reload. */
  getAnswers(sessionId: string): Promise<Record<string, AnswerValue>>;
  /** Idempotent upsert of one answer. Rejects with SESSION_CLOSED after the deadline. */
  saveAnswer(sessionId: string, questionId: string, value: AnswerValue): Promise<void>;
  /** Closes the session and scores it on the server. Safe to call twice. */
  submitSession(sessionId: string): Promise<ExamResult>;
}

export interface ResultService {
  /** Null while the session is still open or does not belong to the caller. */
  getResult(sessionId: string): Promise<ExamResult | null>;
  /** The caller's most recent submitted session for an exam. */
  getLatestResult(examId: string): Promise<ExamResult | null>;
}

export interface QuestionService {
  getQuestions(params?: PageParams & { search?: string; type?: string }): Promise<Paginated<Question>>;
}

export interface SubmissionService {
  getSubmissions(
    params?: PageParams & { examId?: string; studentId?: string; status?: string }
  ): Promise<Paginated<ExamSubmission>>;
  getSubmissionById(id: string): Promise<ExamSubmission | undefined>;
  submitExam(data: Partial<ExamSubmission>): Promise<ExamSubmission>;
}

export interface StudentPerformance {
  totalExams: number;
  completedExams: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
  recentScores: { exam: string; score: number; date: string }[];
}

export interface CoursePerformance {
  totalStudents: number;
  averageScore: number;
  passRate: number;
  completionRate: number;
  examBreakdown: { exam: string; averageScore: number; submissions: number }[];
}

export interface AnalyticsService {
  getDashboardAnalytics(): Promise<AnalyticsData>;
  getStudentPerformance(studentId: string): Promise<StudentPerformance>;
  getCoursePerformance(courseId: string): Promise<CoursePerformance>;
}

export interface NotificationService {
  getNotifications(userId: string): Promise<Notification[]>;
  markAsRead(id: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
}

export interface CertificateService {
  getCertificates(params?: PageParams & { studentId?: string }): Promise<Paginated<Certificate>>;
}

export interface SupportService {
  getTickets(params?: PageParams & { status?: string }): Promise<Paginated<SupportTicket>>;
}

export interface AuditService {
  getLogs(params?: PageParams): Promise<Paginated<AuditLog>>;
}

export interface PaymentService {
  getPayments(params?: PageParams): Promise<Paginated<Payment>>;
}

export interface DraftQuestion {
  text: string;
  options: string[];
  /** Index into `options`. A draft for staff to review; never shown to students. */
  correctIndex: number;
}

/**
 * Placeholder for AI features. The browser never talks to an LLM provider and
 * never holds a provider key: it calls a Supabase Edge Function, which holds
 * the key as a server-side secret and checks that the caller is staff.
 */
export interface AiService {
  generateQuestions(input: { topic: string; count: number }): Promise<DraftQuestion[]>;
}

/** Everything an adapter must provide. */
export interface Services {
  authService: AuthService;
  userService: UserService;
  organizationService: OrganizationService;
  courseService: CourseService;
  examService: ExamService;
  examSessionService: ExamSessionService;
  resultService: ResultService;
  questionService: QuestionService;
  submissionService: SubmissionService;
  analyticsService: AnalyticsService;
  notificationService: NotificationService;
  certificateService: CertificateService;
  supportService: SupportService;
  auditService: AuditService;
  paymentService: PaymentService;
  aiService: AiService;
}
