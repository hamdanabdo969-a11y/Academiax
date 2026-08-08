import { AuditLog } from "@/types";

export const mockAuditLogs: AuditLog[] = [
  { id: "log-1", userId: "user-1", userName: "Alex Thompson", action: "LOGIN", resource: "SYSTEM", createdAt: new Date("2024-06-20T08:00:00"), ip: "192.168.1.1" },
  { id: "log-2", userId: "user-3", userName: "Dr. Michael Chen", action: "CREATE", resource: "EXAM", resourceId: "exam-2", details: "Created exam 'CS101 Final Exam'", createdAt: new Date("2024-06-19T14:00:00"), ip: "192.168.1.2" },
  { id: "log-3", userId: "user-5", userName: "James Wilson", action: "SUBMIT", resource: "EXAM", resourceId: "exam-1", details: "Submitted exam 'CS101 Midterm'", createdAt: new Date("2024-06-19T11:00:00"), ip: "192.168.1.3" },
  { id: "log-4", userId: "user-10", userName: "Bob Martinez", action: "GRADE", resource: "SUBMISSION", resourceId: "sub-7", details: "Graded submission for Alice Johnson", createdAt: new Date("2024-06-19T10:00:00"), ip: "192.168.1.4" },
  { id: "log-5", userId: "user-1", userName: "Alex Thompson", action: "UPDATE", resource: "ORGANIZATION", resourceId: "org-5", details: "Activated organization 'Tech Academy'", createdAt: new Date("2024-06-18T15:00:00"), ip: "192.168.1.1" },
  { id: "log-6", userId: "user-9", userName: "Jane Roberts", action: "LOGIN", resource: "SYSTEM", createdAt: new Date("2024-06-18T09:00:00"), ip: "192.168.1.5" },
  { id: "log-7", userId: "user-3", userName: "Dr. Michael Chen", action: "CREATE", resource: "COURSE", resourceId: "course-8", details: "Created course 'Machine Learning & AI'", createdAt: new Date("2024-06-17T14:00:00"), ip: "192.168.1.2" },
  { id: "log-8", userId: "user-6", userName: "Maria Garcia", action: "DOWNLOAD", resource: "CERTIFICATE", resourceId: "cert-2", details: "Downloaded certificate for CS101", createdAt: new Date("2024-06-17T11:00:00"), ip: "192.168.1.6" },
  { id: "log-9", userId: "user-1", userName: "Alex Thompson", action: "DELETE", resource: "USER", resourceId: "user-13", details: "Deleted inactive user account", createdAt: new Date("2024-06-16T16:00:00"), ip: "192.168.1.1" },
  { id: "log-10", userId: "user-4", userName: "Emily Davis", action: "UPDATE", resource: "QUESTION", resourceId: "q-11", details: "Updated question 'React hooks'", createdAt: new Date("2024-06-16T10:00:00"), ip: "192.168.1.7" },
  { id: "log-11", userId: "user-5", userName: "James Wilson", action: "LOGOUT", resource: "SYSTEM", createdAt: new Date("2024-06-15T17:00:00"), ip: "192.168.1.3" },
  { id: "log-12", userId: "user-10", userName: "Bob Martinez", action: "CREATE", resource: "STUDENT", resourceId: "user-11", details: "Enrolled Alice Johnson in Web Development Bootcamp", createdAt: new Date("2024-06-15T14:00:00"), ip: "192.168.1.4" },
];
