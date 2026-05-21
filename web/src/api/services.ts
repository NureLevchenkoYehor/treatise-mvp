import { apiClient } from "./client";
import type { Essay, EssayDetail, User } from "./types";

export const authService = {
  login: async (credentials: Record<string, string>) => {
    const { data } = await apiClient.post<{ token: string; user: User }>("/auth/login", credentials);
    localStorage.setItem("jwt_token", data.token);
    return data.user;
  },
  register: async (credentials: Record<string, string>) => {
    const { data } = await apiClient.post<{ token: string; user: User }>("/auth/register", credentials);
    localStorage.setItem("jwt_token", data.token);
    return data.user;
  },
  logout: () => {
    localStorage.removeItem("jwt_token");
  },
};

export const essaysService = {
  getAll: async () => {
    const { data } = await apiClient.get<Essay[]>("/essays");
    return data;
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<EssayDetail>(`/essays/${id}`);
    return data;
  },
  create: async (payload: { title: string; content: string }) => {
    const { data } = await apiClient.post<Essay>("/essays", payload);
    return data;
  },
  requestReview: async (id: string) => {
    const { data } = await apiClient.post<Essay>(`/essays/${id}/review`);
    return data;
  },
};

export const analyticsService = {
  logEvent: async (eventType: string, payload: string): Promise<{ success: boolean }> => {
    const token = localStorage.getItem("token");
    const response = await apiClient.post(
      `/analytics/events`,
      { eventType, payload },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },
};