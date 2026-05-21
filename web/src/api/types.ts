export type User = {
  id: string;
  email: string
};

export type Essay = {
  id: string;
  title: string;
  content?: string;
  status: "DRAFT" | "PENDING_REVIEW" | "REVIEWED";
  createdAt: string;
  updatedAt: string
};

export type Review = {
  id: string;
  summary: string;
  createdAt: string
};

export type EssayDetail = Essay & {
  review: Review | null
};

export interface ApiErrorResponse {
  error?:
  | string
  | {
    message?: string;
    issues?: Array<{ message: string }>;
  };
}