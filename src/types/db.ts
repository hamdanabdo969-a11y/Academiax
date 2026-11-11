/**
 * Database types, hand-written until the database exists.
 *
 * This file has the same shape `supabase gen types typescript` produces, so
 * the swap is one command and no other file changes:
 *
 *   npx supabase gen types typescript --project-id <ref> --schema public > src/types/db.ts
 *
 * Nothing outside `src/lib/supabase.ts` and `src/services/supabase/` may import
 * from here; the rest of the app uses the domain types in `src/types/index.ts`.
 *
 * Columns marked "optional" are ones the front end can use but does not
 * require. Every name here is an assumption recorded in
 * docs/integration/05-supabase-contract.md.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

/** profiles.role. "instructor" is tolerated if the schema ever adds it. */
export type DbRole = "student" | "admin" | "instructor";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: DbRole;
          /** optional */
          email?: string | null;
          /** optional */
          avatar_url?: string | null;
          /** optional */
          created_at?: string | null;
          /** optional */
          updated_at?: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: DbRole;
        };
        Update: {
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      exams: {
        Row: {
          id: string;
          title: string;
          duration_minutes: number;
          /** optional */
          description?: string | null;
          /** optional; percent, 0-100 */
          passing_score?: number | null;
          /** optional */
          is_published?: boolean | null;
          /** optional */
          starts_at?: string | null;
          /** optional */
          ends_at?: string | null;
          /** optional */
          created_at?: string | null;
          /** optional */
          updated_at?: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          duration_minutes: number;
          description?: string | null;
          passing_score?: number | null;
          is_published?: boolean | null;
        };
        Update: {
          title?: string;
          duration_minutes?: number;
          description?: string | null;
          passing_score?: number | null;
          is_published?: boolean | null;
        };
        Relationships: [];
      };
      questions: {
        Row: {
          id: string;
          exam_id: string;
          text: string;
          /** optional; display order */
          position?: number | null;
          /** optional; defaults to 1 in the UI */
          points?: number | null;
        };
        Insert: {
          id?: string;
          exam_id: string;
          text: string;
          position?: number | null;
          points?: number | null;
        };
        Update: {
          text?: string;
          position?: number | null;
          points?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "questions_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
        ];
      };
      options: {
        Row: {
          id: string;
          question_id: string;
          text: string;
          /** optional; display order */
          position?: number | null;
        };
        Insert: {
          id?: string;
          question_id: string;
          text: string;
          position?: number | null;
        };
        Update: {
          text?: string;
          position?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "options_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      /** RLS denies students all access. The student code paths never query it. */
      question_answer_keys: {
        Row: {
          question_id: string;
          correct_option_id: string;
        };
        Insert: {
          question_id: string;
          correct_option_id: string;
        };
        Update: {
          correct_option_id?: string;
        };
        Relationships: [];
      };
      exam_sessions: {
        Row: {
          id: string;
          exam_id: string;
          user_id: string;
          started_at: string;
          deadline_at: string;
          submitted_at: string | null;
          score: number | null;
        };
        /** Rows are created and scored only by the RPCs below. */
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "exam_sessions_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
        ];
      };
      session_answers: {
        Row: {
          session_id: string;
          question_id: string;
          option_id: string;
        };
        /** Written only through save_answer. */
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      start_exam_session: {
        Args: { exam_id: string };
        Returns: Json;
      };
      save_answer: {
        Args: { session_id: string; question_id: string; option_id: string };
        Returns: undefined;
      };
      submit_exam_session: {
        Args: { session_id: string };
        Returns: Json;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database["public"]["Tables"];

export type ProfileRow = PublicTables["profiles"]["Row"];
export type ExamRow = PublicTables["exams"]["Row"];
export type QuestionRow = PublicTables["questions"]["Row"];
export type OptionRow = PublicTables["options"]["Row"];
export type ExamSessionRow = PublicTables["exam_sessions"]["Row"];
export type SessionAnswerRow = PublicTables["session_answers"]["Row"];

/**
 * What start_exam_session returns: the session row, optionally with the
 * server clock. `session_id` is accepted as an alias for `id`.
 */
export type StartExamSessionResult = Partial<ExamSessionRow> & {
  session_id?: string;
  server_now?: string | null;
};

/** What submit_exam_session returns. Only `score` is required. */
export type SubmitExamSessionResult = {
  session_id?: string;
  exam_id?: string;
  score: number;
  max_score?: number | null;
  correct_count?: number | null;
  total_questions?: number | null;
  passed?: boolean | null;
  submitted_at?: string | null;
};
