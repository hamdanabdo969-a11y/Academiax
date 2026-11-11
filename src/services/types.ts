import type {
  AnalyticsData,
  AuditLog,
  Certificate,
  Course,
  Exam,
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

/** Everything an adapter must provide. */
export interface Services {
  authService: AuthService;
  userService: UserService;
  organizationService: OrganizationService;
  courseService: CourseService;
  examService: ExamService;
  questionService: QuestionService;
  submissionService: SubmissionService;
  analyticsService: AnalyticsService;
  notificationService: NotificationService;
  certificateService: CertificateService;
  supportService: SupportService;
  auditService: AuditService;
  paymentService: PaymentService;
}
