import api from "./api";
import { ApiResponse, User, Consultation, TimeSlot, ExpertProfile } from "../types";

export const authService = {
  register: (data: { email: string; password: string; name: string; role?: string; accessCode?: string }) =>
    api.post<ApiResponse>("/auth/register", data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse>("/auth/login", data),

  forgotPassword: (email: string) =>
    api.post<ApiResponse>("/auth/forgot-password", { email }),

  resetPassword: (token: string, password: string) =>
    api.post<ApiResponse>("/auth/reset-password", { token, password }),

  getMe: () => api.get<ApiResponse<User>>("/users/me"),

  updateProfile: (data: Partial<User>) =>
    api.put<ApiResponse<User>>("/users/me", data),
};

export const userService = {
  getProfile: () => api.get<ApiResponse<User>>("/users/me"),

  updateProfile: (data: Partial<User>) =>
    api.put<ApiResponse<User>>("/users/me", data),

  uploadPhoto: (file: { uri: string; type: string; name: string }) => {
    const formData = new FormData();
    formData.append("avatar", file as unknown as Blob);
    return api.post<ApiResponse>("/users/me/photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const adminService = {
  getDashboard: () => api.get<ApiResponse>("/admin/analytics"),

  getPendingExperts: () => api.get<ApiResponse>("/admin/experts/pending"),

  verifyExpert: (id: number, data: { status: string; reason?: string }) =>
    api.post<ApiResponse>(`/admin/experts/${id}/verify`, data),

  getUsers: (params?: { role?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse>("/admin/users", { params }),

  updateUserRole: (id: number, role: string) =>
    api.put<ApiResponse>(`/admin/users/${id}/role`, { role }),

  toggleUserActive: (id: number) =>
    api.put<ApiResponse>(`/admin/users/${id}/toggle-active`),
};

export const expertService = {
  search: (params: {
    q?: string;
    category?: string;
    minRating?: number;
    sortBy?: string;
    page?: number;
    limit?: number;
  }) => api.get<ApiResponse>("/experts/search", { params }),

  getProfile: (id: number) =>
    api.get<ApiResponse<ExpertProfile>>(`/experts/${id}`),

  apply: (data: FormData) =>
    api.post<ApiResponse>("/experts/apply", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateProfile: (data: Partial<ExpertProfile>) =>
    api.put<ApiResponse>("/experts/profile", data),

  getAvailableSlots: (expertId: number, date: string, timezone?: string) =>
    api.get<ApiResponse<TimeSlot[]>>(
      `/experts/${expertId}/availability/slots?date=${date}&timezone=${timezone || "UTC"}`
    ),

  setWeeklyAvailability: (slots: { dayOfWeek: string; startTime: string; endTime: string }[]) =>
    api.post<ApiResponse>("/experts/availability/weekly", { slots }),

  setCustomAvailability: (slots: { date: string; startTime: string; endTime: string }[]) =>
    api.post<ApiResponse>("/experts/availability/custom", { slots }),

  getDashboard: () => api.get<ApiResponse>("/experts/me/dashboard"),

  getEarnings: () => api.get<ApiResponse>("/experts/me/earnings"),

  withdraw: (amount: number) =>
    api.post<ApiResponse>("/experts/me/earnings/withdraw", { amount }),

  getAvailability: () => api.get<ApiResponse>("/experts/me/availability"),

  updateAvailability: (slots: { dayOfWeek: string; startTime: string; endTime: string }[]) =>
    api.post<ApiResponse>("/experts/availability/weekly", { slots }),
};

export const consultationService = {
  create: (data: { expertId: number; type: string; scheduledAt?: string; message?: string }) =>
    api.post<ApiResponse<Consultation>>("/consultations", data),

  getAll: (params?: { status?: string; type?: string; page?: number; limit?: number; role?: string }) =>
    api.get<ApiResponse<Consultation[]>>("/consultations", { params }),

  getById: (id: number) =>
    api.get<ApiResponse<Consultation>>(`/consultations/${id}`),

  accept: (id: number) =>
    api.put<ApiResponse<Consultation>>(`/consultations/${id}/accept`),

  decline: (id: number) =>
    api.put<ApiResponse<Consultation>>(`/consultations/${id}/decline`),

  complete: (id: number) =>
    api.put<ApiResponse<Consultation>>(`/consultations/${id}/complete`),

  cancel: (id: number, reason?: string) =>
    api.put<ApiResponse<Consultation>>(`/consultations/${id}/cancel`, { reason }),

  reschedule: (id: number, scheduledAt: string) =>
    api.put<ApiResponse<Consultation>>(`/consultations/${id}/reschedule`, { scheduledAt }),

  getExpertStats: () => api.get<ApiResponse>("/experts/me/dashboard"),
};

export const paymentService = {
  createPaymentIntent: (consultationId: number) =>
    api.post<ApiResponse>("/payments/create-payment-intent", { consultationId }),

  confirmPayment: (paymentIntentId: string) =>
    api.post<ApiResponse>("/payments/confirm-payment", { paymentIntentId }),

  getHistory: () => api.get<ApiResponse>("/payments/history"),

  createAccountLink: () => api.post<ApiResponse>("/payments/create-account-link"),
};

export const reviewService = {
  create: (data: { consultationId: number; rating: number; description?: string }) =>
    api.post<ApiResponse>("/reviews", data),

  getByExpert: (expertId: number) =>
    api.get<ApiResponse>(`/experts/${expertId}/reviews`),
};

export const conversationService = {
  getAll: () => api.get<ApiResponse>("/conversations"),

  getMessages: (id: number) =>
    api.get<ApiResponse>(`/conversations/${id}/messages`),

  sendMessage: (id: number, content: string) =>
    api.post<ApiResponse>(`/conversations/${id}/messages`, { content }),
};

export const notificationService = {
  getAll: () => api.get<ApiResponse>("/notifications"),

  markAsRead: (id: number) =>
    api.put<ApiResponse>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.put<ApiResponse>("/notifications/read-all"),
};
