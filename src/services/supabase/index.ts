import type { AnalyticsData } from "@/types";
import type { Services } from "../types";
import { emptyPage, UnsupportedOperationError, warnUnsupported } from "./unsupported";

const emptyAnalytics: AnalyticsData = {
  totalStudents: 0,
  totalCourses: 0,
  totalExams: 0,
  totalSubmissions: 0,
  averageScore: 0,
  passRate: 0,
  completionRate: 0,
  activeUsers: 0,
  newUsersThisMonth: 0,
  popularCourses: [],
  scoreDistribution: [],
  dailySubmissions: [],
  examPerformance: [],
  recentActivity: [],
};

/**
 * Supabase adapter. Domains are filled in as the contract covers them; anything
 * still routed through `unsupported` has no table to read from.
 */
export const supabaseServices: Services = {
  authService: {
    login: async () => {
      throw new UnsupportedOperationError("Sign-in");
    },
    register: async () => {
      throw new UnsupportedOperationError("Registration");
    },
    getCurrentUser: async () => null,
    forgotPassword: async () => {
      throw new UnsupportedOperationError("Password reset");
    },
    resetPassword: async () => {
      throw new UnsupportedOperationError("Password reset");
    },
  },

  userService: {
    getUsers: async (params) => emptyPage("users", params),
    getUserById: async () => undefined,
    getInstructors: async () => [],
    getStudents: async () => [],
  },

  organizationService: {
    getOrganizations: async (params) => emptyPage("organizations", params),
    getOrganizationById: async () => undefined,
  },

  courseService: {
    getCourses: async (params) => emptyPage("courses", params),
    getCourseById: async () => undefined,
    getStudentCourses: async () => {
      warnUnsupported("courses");
      return [];
    },
  },

  examService: {
    getExams: async (params) => emptyPage("exams", params),
    getExamById: async () => undefined,
    getStudentExams: async () => [],
    createExam: async () => {
      throw new UnsupportedOperationError("Creating an exam");
    },
  },

  questionService: {
    getQuestions: async (params) => emptyPage("question bank", params),
  },

  submissionService: {
    getSubmissions: async (params) => emptyPage("submissions", params),
    getSubmissionById: async () => undefined,
    submitExam: async () => {
      throw new UnsupportedOperationError("Submitting an exam");
    },
  },

  analyticsService: {
    getDashboardAnalytics: async () => {
      warnUnsupported("analytics");
      return emptyAnalytics;
    },
    getStudentPerformance: async () => {
      warnUnsupported("analytics");
      return { totalExams: 0, completedExams: 0, averageScore: 0, bestScore: 0, worstScore: 0, recentScores: [] };
    },
    getCoursePerformance: async () => {
      warnUnsupported("analytics");
      return { totalStudents: 0, averageScore: 0, passRate: 0, completionRate: 0, examBreakdown: [] };
    },
  },

  notificationService: {
    getNotifications: async () => {
      warnUnsupported("notifications");
      return [];
    },
    markAsRead: async () => {},
    markAllAsRead: async () => {},
  },

  certificateService: {
    getCertificates: async (params) => emptyPage("certificates", params),
  },

  supportService: {
    getTickets: async (params) => emptyPage("support tickets", params),
  },

  auditService: {
    getLogs: async (params) => emptyPage("audit logs", params),
  },

  paymentService: {
    getPayments: async (params) => emptyPage("payments", params),
  },
};
