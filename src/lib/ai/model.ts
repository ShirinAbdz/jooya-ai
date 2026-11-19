
import { google } from "@ai-sdk/google";

export const MODEL_ID =
  process.env.AI_MODEL ?? "gemini-2.5-flash";

export const model = () => google(MODEL_ID);
