import type { BoardComment } from "@diffsome/sdk";

// Re-export BoardComment type from SDK
export type Comment = BoardComment;
export type CommentReply = BoardComment;

export interface CommentListResponse {
  success: boolean;
  message: string;
  data: Comment[];
}
