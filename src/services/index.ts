import { DATA_SOURCE } from "@/lib/config";
import { mockServices } from "./mock-service";
import { supabaseServices } from "./supabase";
import type { Services } from "./types";

/**
 * The only module application code imports data access from. The adapter is
 * chosen once, at build time, by NEXT_PUBLIC_DATA_SOURCE (mock | supabase).
 */
const services: Services = DATA_SOURCE === "supabase" ? supabaseServices : mockServices;

export const {
  authService,
  userService,
  organizationService,
  courseService,
  examService,
  examSessionService,
  resultService,
  questionService,
  submissionService,
  analyticsService,
  notificationService,
  certificateService,
  supportService,
  auditService,
  paymentService,
  aiService,
} = services;

export type * from "./types";
