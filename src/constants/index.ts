export const APP_NAME = "ExamFlow";
export const APP_DESCRIPTION = "Modern online examination and assessment management platform";
export const APP_VERSION = "1.0.0";

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ORGANIZATION_OWNER: "ORGANIZATION_OWNER",
  INSTRUCTOR: "INSTRUCTOR",
  ASSISTANT_INSTRUCTOR: "ASSISTANT_INSTRUCTOR",
  STUDENT: "STUDENT",
} as const;

export const EXAM_STATUS = {
  DRAFT: "DRAFT",
  SCHEDULED: "SCHEDULED",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  ARCHIVED: "ARCHIVED",
} as const;

export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  SINGLE_CHOICE: "Single Choice",
  TRUE_FALSE: "True/False",
  ESSAY: "Essay",
  SHORT_ANSWER: "Short Answer",
  MATCHING: "Matching",
  ORDERING: "Ordering",
  FILL_IN_BLANK: "Fill in the Blank",
  FILE_UPLOAD: "File Upload",
  CODING: "Coding",
} as const;

export const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Free",
    tier: "FREE",
    price: 0,
    currency: "USD",
    interval: "monthly",
    features: [
      "Up to 50 students",
      "Up to 3 courses",
      "Basic analytics",
      "Email support",
    ],
    maxUsers: 5,
    maxCourses: 3,
    maxStudents: 50,
  },
  {
    id: "starter",
    name: "Starter",
    tier: "STARTER",
    price: 29,
    currency: "USD",
    interval: "monthly",
    features: [
      "Up to 200 students",
      "Up to 10 courses",
      "Advanced analytics",
      "Question bank",
      "Priority email support",
    ],
    maxUsers: 10,
    maxCourses: 10,
    maxStudents: 200,
    isPopular: true,
  },
  {
    id: "professional",
    name: "Professional",
    tier: "PROFESSIONAL",
    price: 99,
    currency: "USD",
    interval: "monthly",
    features: [
      "Up to 1000 students",
      "Unlimited courses",
      "Advanced analytics & reports",
      "Question bank with AI",
      "Custom branding",
      "API access",
      "Phone & email support",
    ],
    maxUsers: 25,
    maxCourses: -1,
    maxStudents: 1000,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tier: "ENTERPRISE",
    price: 299,
    currency: "USD",
    interval: "monthly",
    features: [
      "Unlimited students",
      "Unlimited courses",
      "Everything in Professional",
      "Dedicated server",
      "SSO & SAML",
      "Custom integrations",
      "24/7 dedicated support",
      "SLA guarantee",
    ],
    maxUsers: -1,
    maxCourses: -1,
    maxStudents: -1,
  },
];

export const SIDEBAR_WIDTH = 280;
export const SIDEBAR_COLLAPSED_WIDTH = 72;
export const HEADER_HEIGHT = 64;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: string;
}

/** Maps a user role onto the dashboard URL segment that role's pages live under. */
export const ROLE_SEGMENTS: Record<string, "student" | "instructor" | "admin"> = {
  super_admin: "admin",
  organization_owner: "admin",
  instructor: "instructor",
  assistant_instructor: "instructor",
  student: "student",
};

export function getRoleSegment(role?: string | null): "student" | "instructor" | "admin" {
  return ROLE_SEGMENTS[(role || "").toLowerCase()] || "student";
}

export const NAVIGATION: Record<string, NavItem[]> = {
  student: [
    { key: "dashboard", label: "Dashboard", href: "/student/dashboard", icon: "LayoutDashboard" },
    { key: "myCourses", label: "My Courses", href: "/student/courses", icon: "BookOpen" },
    { key: "myExams", label: "My Exams", href: "/student/exams", icon: "FileText" },
    { key: "certificates", label: "Certificates", href: "/student/certificates", icon: "Award" },
    { key: "notifications", label: "Notifications", href: "/student/notifications", icon: "Bell" },
    { key: "profile", label: "Profile", href: "/student/profile", icon: "User" },
    { key: "settings", label: "Settings", href: "/student/settings", icon: "Settings" },
  ],
  instructor: [
    { key: "dashboard", label: "Dashboard", href: "/instructor/dashboard", icon: "LayoutDashboard" },
    { key: "courses", label: "Courses", href: "/instructor/courses", icon: "BookOpen" },
    { key: "students", label: "Students", href: "/instructor/students", icon: "Users" },
    { key: "exams", label: "Exams", href: "/instructor/exams", icon: "FileText" },
    { key: "questionBank", label: "Question Bank", href: "/instructor/question-bank", icon: "Library" },
    { key: "results", label: "Results", href: "/instructor/results", icon: "ClipboardCheck" },
    { key: "analytics", label: "Analytics", href: "/instructor/analytics", icon: "BarChart3" },
    { key: "certificates", label: "Certificates", href: "/instructor/certificates", icon: "Award" },
    { key: "notifications", label: "Notifications", href: "/instructor/notifications", icon: "Bell" },
    { key: "profile", label: "Profile", href: "/instructor/profile", icon: "User" },
    { key: "settings", label: "Settings", href: "/instructor/settings", icon: "Settings" },
  ],
  admin: [
    { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
    { key: "organizations", label: "Organizations", href: "/admin/organizations", icon: "Building2" },
    { key: "users", label: "Users", href: "/admin/users", icon: "Users" },
    // Exam authoring lives in the instructor section, which admins may enter.
    { key: "exams", label: "Exams", href: "/instructor/exams", icon: "FileText" },
    { key: "subscriptions", label: "Subscriptions", href: "/admin/subscriptions", icon: "CreditCard" },
    { key: "payments", label: "Payments", href: "/admin/payments", icon: "DollarSign" },
    { key: "auditLogs", label: "Audit Logs", href: "/admin/audit-logs", icon: "ScrollText" },
    { key: "supportTickets", label: "Support Tickets", href: "/admin/support-tickets", icon: "Headphones" },
    { key: "notifications", label: "Notifications", href: "/admin/notifications", icon: "Bell" },
    { key: "profile", label: "Profile", href: "/admin/profile", icon: "User" },
    { key: "settings", label: "Settings", href: "/admin/settings", icon: "Settings" },
  ],
};
