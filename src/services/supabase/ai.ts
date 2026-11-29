import { getSupabase } from "@/lib/supabase";
import { ServiceError } from "../errors";
import type { AiService, DraftQuestion } from "../types";
import { toServiceError } from "./errors";

/** Name of the Edge Function this placeholder expects. It does not exist yet. */
export const GENERATE_QUESTIONS_FUNCTION = "generate-questions";

/**
 * AI through a Supabase Edge Function. supabase-js attaches the caller's JWT,
 * so the function can verify the user and their role before spending tokens.
 * The provider key lives only in the function's secrets
 * (`supabase secrets set ...`), never in this repository or in the browser.
 */
export const supabaseAiService: AiService = {
  generateQuestions: async ({ topic, count }) => {
    const { data, error } = await getSupabase().functions.invoke<{ questions?: DraftQuestion[] }>(
      GENERATE_QUESTIONS_FUNCTION,
      { body: { topic, count } }
    );

    if (error) throw toServiceError(error);
    if (!Array.isArray(data?.questions)) {
      throw new ServiceError("UNKNOWN", `${GENERATE_QUESTIONS_FUNCTION} returned no questions.`);
    }
    return data.questions;
  },
};
