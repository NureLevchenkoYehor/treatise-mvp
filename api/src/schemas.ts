import { z } from "zod";

export const AuthRequestSchema = z.object({
  email: z.email("Wrong email format"),
  password: z.string().min(8, "The password must be at least 8 characters long"),
});

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.string(),
    email: z.string(),
  }),
});

const ESSAY_STATUSES = ["DRAFT", "PENDING_REVIEW", "REVIEWED"] as const;

export type EssayStatus = (typeof ESSAY_STATUSES)[number];

export const EssaySchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  status: z.enum(ESSAY_STATUSES),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const ReviewSchema = z.object({
  id: z.string(),
  summary: z.string(),
  createdAt: z.iso.datetime()
});

export const CreateEssayRequestSchema = z.object({
  title: z.string()
    .min(3, "The title must contain at least 3 characters")
    .max(100, "The title cannot exceed 100 characters"),
  content: z.string()
    .min(500, "To activate the task, the text must contain at least 500 characters"),
});

export const EssayListResponseSchema = z.array(
  EssaySchema.omit({ content: true })
);

export const EssayDetailResponseSchema = EssaySchema.extend({
  review: ReviewSchema.nullable(),
});

export const RequestReviewParamSchema = z.object({
  id: z.uuid("Invalid ID format"),
});

export type AuthRequest = z.infer<typeof AuthRequestSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export type CreateEssayRequest = z.infer<typeof CreateEssayRequestSchema>;
export type EssayResponse = z.infer<typeof EssaySchema>;
export type EssayListResponse = z.infer<typeof EssayListResponseSchema>;
export type EssayDetailResponse = z.infer<typeof EssayDetailResponseSchema>;