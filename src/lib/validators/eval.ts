import { z } from "zod";

export const createEvalRunSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be under 200 characters"),
  promptId: z.string().cuid("Invalid prompt ID"),
  testCases: z
    .array(
      z.object({
        name: z.string().min(1, "Test case name is required"),
        input: z.record(z.string(), z.string()),
        expectedOutput: z.string().optional(),
      })
    )
    .min(1, "At least one test case is required"),
});

export const evalFilterSchema = z.object({
  promptId: z.string().optional(),
  status: z
    .enum(["PENDING", "RUNNING", "COMPLETED", "FAILED"])
    .optional(),
  sortBy: z.enum(["createdAt", "avgScore"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(25),
});

export type CreateEvalRunInput = z.infer<typeof createEvalRunSchema>;
export type EvalFilterInput = z.infer<typeof evalFilterSchema>;
