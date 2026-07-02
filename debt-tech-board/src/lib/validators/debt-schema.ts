import { z } from "zod";

export const createDebtSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(5000).default(""),
  category: z.enum(["code", "architecture", "testing", "infrastructure", "documentation", "dependency"]),
  severity: z.enum(["critical", "high", "medium", "low"]),
  effort: z.enum(["xs", "s", "m", "l", "xl"]),
  impact: z.coerce.number().min(1).max(10),
  area: z.string().min(1, "Area is required").max(100),
  tags: z.string().transform((val) => val.split(",").map((t) => t.trim()).filter(Boolean)).default(""),
  assignee: z.string().max(100).optional().default(""),
  reporter: z.string().min(1, "Reporter is required").max(100),
  dueDate: z.string().optional().default(""),
});

export const updateDebtSchema = createDebtSchema.partial();

export type CreateDebtInput = z.infer<typeof createDebtSchema>;
