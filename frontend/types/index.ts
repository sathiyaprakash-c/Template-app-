export type Project = {
  id: number;
  name: string;
  client_name: string;
  description?: string | null;
  status: string;
  start_date?: string | null;
  deadline?: string | null;
  created_at: string;
  updated_at?: string | null;
};

export type Ticket = {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  category: string;
  due_date?: string | null;
  project_id: number;
  created_at: string;
  updated_at?: string | null;
  project: Project;
};

export type DashboardSummary = {
  total_projects: number;
  active_projects: number;
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  testing_tickets: number;
  resolved_tickets: number;
  critical_tickets: number;
};
