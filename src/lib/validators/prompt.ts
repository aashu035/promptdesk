import { z } from "zod";

export const createPromptSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be under 200 characters"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
  content: z.string().min(1, "Prompt content is required"),
  model: z.string().default("gemini-2.0-flash"),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().int().min(1).max(8192).default(1024),
  tags: z.array(z.string()).default([]),
  category: z.string().optional(),
});

export const updatePromptSchema = createPromptSchema.partial().extend({
  id: z.string().cuid(),
});

export const promptFilterSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isFavorite: z.boolean().optional(),
  sortBy: z
    .enum(["name", "createdAt", "updatedAt"])
    .default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(25),
});

export type CreatePromptInput = z.infer<typeof createPromptSchema>;
export type UpdatePromptInput = z.infer<typeof updatePromptSchema>;
export type PromptFilterInput = z.infer<typeof promptFilterSchema>;
