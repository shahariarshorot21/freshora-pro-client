import { api } from "@/lib/api";
import type { ApiResponse } from "@/types";

export const aiService = {
  ask: (message: string, conversation: { role: "user" | "model"; text: string }[]) =>
    api.post<ApiResponse<{ answer: string; suggestions?: string[] }>>("/ai/ask", { message, conversation }),
};
