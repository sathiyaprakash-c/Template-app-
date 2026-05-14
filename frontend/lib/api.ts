import type { DashboardSummary, Project, Ticket } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_PREFIX = `${API_URL}/api/v1`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  return response.json();
}

export const api = {
  summary: () => request<DashboardSummary>("/dashboard/summary"),
  projects: (params = "") => request<Project[]>(`/projects${params}`),
  createProject: (payload: Partial<Project>) => request<Project>("/projects", { method: "POST", body: JSON.stringify(payload) }),
  updateProject: (id: number, payload: Partial<Project>) => request<Project>(`/projects/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteProject: (id: number) => request<{ message: string }>(`/projects/${id}`, { method: "DELETE" }),
  tickets: (params = "") => request<Ticket[]>(`/tickets${params}`),
  createTicket: (payload: Partial<Ticket>) => request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(payload) }),
  updateTicket: (id: number, payload: Partial<Ticket>) => request<Ticket>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  updateTicketStatus: (id: number, status: string) => request<Ticket>(`/tickets/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteTicket: (id: number) => request<{ message: string }>(`/tickets/${id}`, { method: "DELETE" })
};
