import { Payment } from "@/types";

export const mockPayments: Payment[] = [
  { id: "pay-1", organizationId: "org-2", organizationName: "Acme University", amount: 299, currency: "USD", status: "completed", method: "credit_card", description: "Professional Plan - Monthly", createdAt: new Date("2024-06-01") },
  { id: "pay-2", organizationId: "org-3", organizationName: "EduTech Solutions", amount: 99, currency: "USD", status: "completed", method: "bank_transfer", description: "Starter Plan - Monthly", createdAt: new Date("2024-06-01") },
  { id: "pay-3", organizationId: "org-5", organizationName: "Tech Academy", amount: 99, currency: "USD", status: "pending", method: "credit_card", description: "Starter Plan - Monthly", createdAt: new Date("2024-06-15") },
  { id: "pay-4", organizationId: "org-2", organizationName: "Acme University", amount: 299, currency: "USD", status: "completed", method: "credit_card", description: "Professional Plan - Monthly", createdAt: new Date("2024-05-01") },
  { id: "pay-5", organizationId: "org-3", organizationName: "EduTech Solutions", amount: 99, currency: "USD", status: "completed", method: "credit_card", description: "Starter Plan - Monthly", createdAt: new Date("2024-05-01") },
  { id: "pay-6", organizationId: "org-2", organizationName: "Acme University", amount: 299, currency: "USD", status: "completed", method: "bank_transfer", description: "Professional Plan - Monthly", createdAt: new Date("2024-04-01") },
  { id: "pay-7", organizationId: "org-3", organizationName: "EduTech Solutions", amount: 99, currency: "USD", status: "completed", method: "credit_card", description: "Starter Plan - Monthly", createdAt: new Date("2024-04-01") },
  { id: "pay-8", organizationId: "org-2", organizationName: "Acme University", amount: 3588, currency: "USD", status: "completed", method: "bank_transfer", description: "Professional Plan - Yearly", createdAt: new Date("2024-01-15") },
  { id: "pay-9", organizationId: "org-3", organizationName: "EduTech Solutions", amount: 99, currency: "USD", status: "failed", method: "credit_card", description: "Starter Plan - Monthly", createdAt: new Date("2024-03-01") },
  { id: "pay-10", organizationId: "org-3", organizationName: "EduTech Solutions", amount: 99, currency: "USD", status: "refunded", method: "credit_card", description: "Starter Plan - Monthly - Refund", createdAt: new Date("2024-03-05") },
];
