// ==========================================
// ENUMS
// ==========================================
export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ORGANIZATION_OWNER = "ORGANIZATION_OWNER",
  INSTRUCTOR = "INSTRUCTOR",
  ASSISTANT_INSTRUCTOR = "ASSISTANT_INSTRUCTOR",
  STUDENT = "STUDENT",
}

export enum ExamStatus {
  DRAFT = "DRAFT",
  SCHEDULED = "SCHEDULED",
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  ARCHIVED = "ARCHIVED",
}

export enum QuestionType {
  MULTIPLE_CHOICE = "MULTIPLE_CHOICE",
  SINGLE_CHOICE = "SINGLE_CHOICE",
  TRUE_FALSE = "TRUE_FALSE",
  ESSAY = "ESSAY",
  SHORT_ANSWER = "SHORT_ANSWER",
  MATCHING = "MATCHING",
  ORDERING = "ORDERING",
  FILL_IN_BLANK = "FILL_IN_BLANK",
  FILE_UPLOAD = "FILE_UPLOAD",
  CODING = "CODING",
}

export enum SubmissionStatus {
  NOT_STARTED = "NOT_STARTED",
  IN_PROGRESS = "IN_PROGRESS",
  SUBMITTED = "SUBMITTED",
  GRADED = "GRADED",
  OVERDUE = "OVERDUE",
}

export enum SubscriptionTier {
  FREE = "FREE",
  STARTER = "STARTER",
  PROFESSIONAL = "PROFESSIONAL",
  ENTERPRISE = "ENTERPRISE",
}

// ==========================================
// INTERFACES
// ==========================================
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  organizationId?: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  lastLogin?: Date;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiry?: Date;
  maxUsers: number;
  maxCourses: number;
  maxStudents: number;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  code: string;
  instructorId: string;
  instructorName: string;
  organizationId: string;
  thumbnail?: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: string;
  modules: number;
  students: number;
  exams: number;
  createdAt: Date;
  updatedAt: Date;
  status: "draft" | "published" | "archived";
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  instructorId: string;
  instructorName: string;
  status: ExamStatus;
  duration: number; // minutes
  passingScore: number;
  maxAttempts: number;
  questions: Question[];
  totalPoints: number;
  shuffleQuestions: boolean;
  showResults: boolean;
  restrictToStudents: string[];
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  submissions: number;
  averageScore?: number;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  points: number;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  /** Alternative spellings accepted for short-answer questions. */
  acceptableAnswers?: string[];
  matchingPairs?: MatchingPair[];
  orderedItems?: string[];
  blanks?: Blank[];
  codingTemplate?: string;
  codingLanguage?: string;
  fileTypes?: string[];
  maxFileSize?: number;
  tags?: string[];
  explanation?: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Blank {
  id: string;
  position: number;
  correctAnswer: string;
  acceptableAnswers?: string[];
}

export interface ExamSubmission {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  startedAt: Date;
  submittedAt?: Date;
  status: SubmissionStatus;
  answers: Answer[];
  totalScore?: number;
  maxScore?: number;
  percentage?: number;
  passed?: boolean;
  gradedBy?: string;
  gradedAt?: Date;
  timeSpent?: number;
  flaggedQuestions?: string[];
}

export interface Answer {
  questionId: string;
  type: QuestionType;
  value: string | string[] | MatchingAnswer[] | OrderedAnswer[] | BlankAnswer[];
  isCorrect?: boolean;
  score?: number;
  maxScore: number;
  feedback?: string;
}

export interface MatchingAnswer {
  pairId: string;
  left: string;
  right: string;
}

export interface OrderedAnswer {
  itemId: string;
  position: number;
}

export interface BlankAnswer {
  blankId: string;
  answer: string;
  isCorrect: boolean;
}

// ---- Sitting an exam -------------------------------------------------------
// What a student is given and what comes back. None of these types has a field
// that could carry an answer key, so a key cannot reach the exam screen by
// accident: the compiler rejects `isCorrect` or `correctAnswer` here.

/** A student's answer: an option id, several option ids, or free text. */
export type AnswerValue = string | string[];

export interface TakingOption {
  id: string;
  text: string;
}

export interface TakingQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  points: number;
  options?: TakingOption[];
}

export interface ExamForTaking {
  id: string;
  title: string;
  description: string;
  /** Minutes. Shown before starting; the running clock uses the session deadline. */
  duration: number;
  passingScore?: number;
  totalPoints: number;
  questions: TakingQuestion[];
}

export interface ExamSession {
  id: string;
  examId: string;
  /** Set by the server when the session was created. */
  startedAt: Date;
  /** Set by the server. The countdown runs to this instant and nothing else. */
  deadlineAt: Date;
  submittedAt?: Date;
  /** Server clock when the session was returned, to correct a wrong device clock. */
  serverNow?: Date;
}

/** Scored by the server (or the mock adapter standing in for it). */
export interface ExamResult {
  sessionId: string;
  examId: string;
  score: number;
  maxScore?: number;
  /** 0-100. */
  percentage: number;
  passed?: boolean;
  passingScore?: number;
  correctCount?: number;
  incorrectCount?: number;
  submittedAt?: Date;
}

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  examId: string;
  examTitle: string;
  score: number;
  grade: string;
  issuedAt: Date;
  certificateUrl: string;
  certificateNumber: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  link?: string;
  createdAt: Date;
}

export interface AnalyticsData {
  totalStudents: number;
  totalCourses: number;
  totalExams: number;
  totalSubmissions: number;
  averageScore: number;
  passRate: number;
  completionRate: number;
  revenue?: number;
  activeUsers: number;
  newUsersThisMonth: number;
  popularCourses: { id: string; title: string; students: number }[];
  scoreDistribution: { range: string; count: number }[];
  dailySubmissions: { date: string; count: number }[];
  examPerformance: { examId: string; title: string; averageScore: number; passRate: number }[];
  recentActivity: { id: string; type: string; description: string; timestamp: Date; userId: string; userName: string }[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ip?: string;
  createdAt: Date;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: SubscriptionTier;
  price: number;
  currency: string;
  interval: "monthly" | "yearly";
  features: string[];
  maxUsers: number;
  maxCourses: number;
  maxStudents: number;
  isPopular?: boolean;
}

export interface Payment {
  id: string;
  organizationId: string;
  organizationName: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "refunded";
  method: string;
  description: string;
  createdAt: Date;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  category: string;
  assignedTo?: string;
  messages: TicketMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  attachments?: string[];
  createdAt: Date;
}

export interface DashboardStats {
  title: string;
  value: string | number;
  change: number;
  changeType: "increase" | "decrease";
  icon: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface TableColumn<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface FilterState {
  search?: string;
  status?: string;
  dateRange?: { from: Date; to: Date };
  [key: string]: unknown;
}
