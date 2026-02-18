import * as zod from "zod";

export const createPostSchema = zod.object({
  title: zod
    .string({ error: "Title must be a string" })
    .trim()
    .min(3, "Title must be at least 3 characters long")
    .max(50, "Title must be at most 50 characters long"),
  description: zod
    .string({ error: "Description must be a string" })
    .trim()
    .min(10, "Description must be at least 10 characters long")
    .max(500, "Description must be at most 500 characters long"),
  file_url: zod.string().optional(),
  file_type: zod.string().optional(),
  location: zod.string({ error: "Location must be a string" }).optional(),
  source_url: zod.string({ error: "Source URL must be a string" }).optional(),
  severity: zod
    .enum(["low", "medium", "high", "critical"], {
      error: "Severity must either be low, medium, high or critical",
    })
    .optional(),
});

export type CreatePostFormValues = zod.infer<typeof createPostSchema>;
export const createPostDefaultValues: CreatePostFormValues = {
  title: "",
  description: "",
  file_url: "",
  file_type: "",
  location: "",
  source_url: "",
  severity: "low",
};
