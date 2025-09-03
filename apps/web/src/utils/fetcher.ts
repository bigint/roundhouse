import type {
  AuthMeResponse,
  MessageResponse,
  MessagesResponse,
  SendMessageRequest,
  SuccessResponse,
  ThreadsResponse
} from "@roundhouse/data/discord";
import { API_URL } from "@/config";

export const apiClient = async <T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<T> => {
  const response = await fetch(input, {
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init?.headers || {})
    },
    ...init
  });
  const data: unknown = await response.json().catch(() => {
    throw new Error("Invalid JSON response");
  });

  if (!response.ok) {
    const body = data as { error?: unknown; message?: unknown } | null;
    const message =
      (typeof body?.error === "string" ? body.error : null) ??
      (typeof body?.message === "string" ? body.message : null) ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
};

interface HonoClient {
  auth: {
    me: () => Promise<AuthMeResponse>;
    logout: () => Promise<SuccessResponse>;
  };
  threads: {
    get: (params?: { cursor?: string | null }) => Promise<ThreadsResponse>;
    messages: {
      delete: (params: {
        id: string;
        messageId: string;
      }) => Promise<SuccessResponse>;
      get: (params: { id: string }) => Promise<MessagesResponse>;
      post: (
        params: { id: string },
        json: SendMessageRequest
      ) => Promise<MessageResponse>;
    };
    summarize: {
      post: (params: { id: string }) => Promise<MessageResponse>;
    };
  };
}

export const hono: HonoClient = {
  auth: {
    logout: () =>
      apiClient(`${API_URL}/auth/logout`, {
        headers: { "Content-Type": "application/json" },
        method: "POST"
      }),
    me: () => apiClient(`${API_URL}/auth/me`)
  },
  threads: {
    get: (params?: { cursor?: string | null }) => {
      const url = new URL(`${API_URL}/threads`);
      if (params?.cursor) url.searchParams.set("cursor", String(params.cursor));
      return apiClient<ThreadsResponse>(url.toString());
    },
    messages: {
      delete: (params: { id: string; messageId: string }) =>
        apiClient<SuccessResponse>(
          `${API_URL}/threads/${params.id}/messages/${params.messageId}`,
          { method: "DELETE" }
        ),
      get: (params: { id: string }) =>
        apiClient<MessagesResponse>(`${API_URL}/threads/${params.id}/messages`),
      post: (params: { id: string }, json: SendMessageRequest) =>
        apiClient<MessageResponse>(`${API_URL}/threads/${params.id}/messages`, {
          body: JSON.stringify(json),
          headers: { "Content-Type": "application/json" },
          method: "POST"
        })
    },
    summarize: {
      post: (params: { id: string }) =>
        apiClient<MessageResponse>(
          `${API_URL}/threads/${params.id}/summarize`,
          { method: "POST" }
        )
    }
  }
};
