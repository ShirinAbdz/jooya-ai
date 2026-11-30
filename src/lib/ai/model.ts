import { createGroq } from "@ai-sdk/groq";

export const MODEL_ID = process.env.AI_MODEL ?? "openai/gpt-oss-20b";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

export const model = () => groq(MODEL_ID);
