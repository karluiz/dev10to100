import { z } from "zod";

export const createPromptSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  content: z.string().min(10, "Prompt must be at least 10 characters"),
  description: z.string().max(500).default(""),
  category: z.enum([
    "coding", "writing", "analysis", "creative", "system",
    "conversation", "extraction", "translation", "other",
  ]),
  tags: z.string().transform((val) => val.split(",").map((t) => t.trim()).filter(Boolean)).default(""),
  model: z.string().default("any"),
  provider: z.string().default("any"),
  temperature: z.coerce.number().min(0).max(2).optional(),
  maxTokens: z.coerce.number().min(1).optional(),
  author: z.string().min(1, "Author is required").max(100),
});

export type CreatePromptInput = z.infer<typeof createPromptSchema>;

export const createCollectionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(500).default(""),
  icon: z.string().default("📁"),
  color: z.string().default("#6366f1"),
  author: z.string().min(1).max(100),
});
