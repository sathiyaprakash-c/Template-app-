"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { StatCard } from "@/components/StatCard";
import { api } from "@/lib/api";
import type { DashboardSummary, Project, Ticket } from "@/types";

const projectStatuses = ["Planning", "Active", "On Hold", "Completed", "Cancelled"];
const ticketStatuses = ["Open", "In Progress", "Testing", "Resolved", "Closed", "Reopened"];
const priorities = ["Low", "Medium", "High", "Critical"];
const categories = ["Bug", "Feature", "Improvement", "Task", "Support"];

const emptySummary: DashboardSummary = {
  total_projects: 0,
  active_projects: 0,
  total_tickets: 0,
  open_tickets: 0,
  in_progress_tickets: 0,
  testing_tickets: 0,
  resolved_tickets: 0,
  critical_tickets: 0
};

export default function Home() {
  const [summary, setSummary] = useState<DashboardSummary>(emptySummary);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [message, setMessage] = useState("");
  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("All");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("All");

  const [projectForm, setProjectForm] = useState({
    name: "",
    client_name: "",
    description: "",
    status: "Planning",
    start_date: "",
    deadline: ""
  });

  const [ticketForm, setTicketForm] = useState({
    title: "",
    description: "",
    project_id: "",
    priority: "Medium",
    status: "Open",
    category: "Bug",
    due_date: ""
  });

  const selectedProjectExists = useMemo(
    () => projects.some((project) => String(project.id) === ticketForm.project_id),
    [projects, ticketForm.project_id]
  );

  async function refreshAll() {
    const [summaryData, projectData] = await Promise.all([api.summary(), api.projects()]);
    setSummary(summaryData);
    setProjects(projectData);
    if (!ticketForm.project_id && projectData.length > 0) {
      setTicketForm((current) => ({ ...current, project_id: String(projectData[0].id) }));
    }
    await loadTickets();
  }

  async function loadTickets() {
    const params = new URLSearchParams();
    if (ticketSearch.trim()) params.set("q", ticketSearch.trim());
    if (ticketStatusFilter !== "All") params.set("status", ticketStatusFilter);
    if (ticketPriorityFilter !== "All") params.set("priority", ticketPriorityFilter);
    const query = params.toString() ? `?${params.toString()}` : "";
    setTickets(await api.tickets(query));
  }

  useEffect(() => {
    refreshAll().catch((error) => setMessage(error.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadTickets().catch((error) => setMessage(error.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketStatusFilter, ticketPriorityFilter]);

  async function createProject(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    try {
      await api.createProject({
        ...projectForm,
        start_date: projectForm.start_date || null,
        deadline: projectForm.deadline || null
      });
      setProjectForm({ name: "", client_name: "", description: "", status: "Planning", start_date: "", deadline: "" });
      await refreshAll();
      setMessage("Project created successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Project creation failed.");
    }
  }

  async function createTicket(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (!ticketForm.project_id || !selectedProjectExists) {
      setMessage("Create or select a project first.");
      return;
    }
    try {
      await api.createTicket({
        ...ticketForm,
        project_id: Number(ticketForm.project_id),
        due_date: ticketForm.due_date || null
      });
      setTicketForm((current) => ({
        ...current,
        title: "",
        description: "",
        priority: "Medium",
        status: "Open",
        category: "Bug",
        due_date: ""
      }));
      await refreshAll();
      setMessage("Ticket created successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ticket creation failed.");
    }
  }

  async function updateTicketStatus(ticketId: number, status: string) {
    await api.updateTicketStatus(ticketId, status);
    await refreshAll();
  }

  async function deleteTicket(ticketId: number) {
    await api.deleteTicket(ticketId);
    await refreshAll();
  }

  async function deleteProject(projectId: number) {
    await api.deleteProject(projectId);
    await refreshAll();
  }

  return (
    <main className="min-h-screen bg-page px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-primary">Full-stack foundation</p>
            <h1 className="mt-1 text-4xl font-black tracking-tight text-ink">BugBoard App v2</h1>
            <p className="mt-2 max-w-2xl text-sm font-medium text-muted">
              Project and ticket management app with Docker-ready full-stack structure.
            </p>
          </div>
          <button
            onClick={() => refreshAll()}
            className="rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white shadow-soft hover:bg-slate-800"
          >
            Refresh
          </button>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Projects" value={summary.total_projects} tone="blue" />
          <StatCard title="Active Projects" value={summary.active_projects} tone="green" />
          <StatCard title="Open Tickets" value={summary.open_tickets} tone="orange" />
          <StatCard title="Critical" value={summary.critical_tickets} tone="red" />
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
            <h2 className="text-xl font-black text-ink">Create Project</h2>
            <form onSubmit={createProject} className="mt-4 grid gap-3">
              <input className="h-11 rounded-lg border border-line px-3 text-sm" placeholder="Project name" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} />
              <input className="h-11 rounded-lg border border-line px-3 text-sm" placeholder="Client name" value={projectForm.client_name} onChange={(e) => setProjectForm({ ...projectForm, client_name: e.target.value })} />
              <textarea className="h-24 rounded-lg border border-line px-3 py-3 text-sm" placeholder="Project description" value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} />
              <div className="grid gap-3 sm:grid-cols-3">
                <select className="h-11 rounded-lg border border-line px-3 text-sm" value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}>
                  {projectStatuses.map((item) => <option key={item}>{item}</option>)}
                </select>
                <input className="h-11 rounded-lg border border-line px-3 text-sm" type="date" value={projectForm.start_date} onChange={(e) => setProjectForm({ ...projectForm, start_date: e.target.value })} />
                <input className="h-11 rounded-lg border border-line px-3 text-sm" type="date" value={projectForm.deadline} onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })} />
              </div>
              <button className="w-fit rounded-lg bg-primary px-5 py-3 text-sm font-black text-white hover:bg-blue-700">Add Project</button>
            </form>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
            <h2 className="text-xl font-black text-ink">Create Ticket</h2>
            <form onSubmit={createTicket} className="mt-4 grid gap-3">
              <input className="h-11 rounded-lg border border-line px-3 text-sm" placeholder="Ticket title" value={ticketForm.title} onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })} />
              <textarea className="h-24 rounded-lg border border-line px-3 py-3 text-sm" placeholder="Describe the bug, issue, task or requirement" value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} />
              <select className="h-11 rounded-lg border border-line px-3 text-sm" value={ticketForm.project_id} onChange={(e) => setTicketForm({ ...ticketForm, project_id: e.target.value })}>
                {projects.length === 0 ? <option value="">Select project</option> : null}
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
              <div className="grid gap-3 sm:grid-cols-4">
                <select className="h-11 rounded-lg border border-line px-3 text-sm" value={ticketForm.priority} onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}>{priorities.map((item) => <option key={item}>{item}</option>)}</select>
                <select className="h-11 rounded-lg border border-line px-3 text-sm" value={ticketForm.status} onChange={(e) => setTicketForm({ ...ticketForm, status: e.target.value })}>{ticketStatuses.map((item) => <option key={item}>{item}</option>)}</select>
                <select className="h-11 rounded-lg border border-line px-3 text-sm" value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
                <input className="h-11 rounded-lg border border-line px-3 text-sm" type="date" value={ticketForm.due_date} onChange={(e) => setTicketForm({ ...ticketForm, due_date: e.target.value })} />
              </div>
              <button className="w-fit rounded-lg bg-success px-5 py-3 text-sm font-black text-white hover:bg-emerald-700">Add Ticket</button>
            </form>
          </div>
        </section>

        {message ? <div className="mt-5 rounded-xl bg-white px-4 py-3 text-sm font-bold text-ink shadow-soft ring-1 ring-slate-200">{message}</div> : null}

        <section className="mt-6 grid gap-5 lg:grid-cols-[360px_1fr]">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black text-ink">Projects</h2>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">{projects.length}</span>
            </div>
            <div className="space-y-3">
              {projects.length === 0 ? <p className="text-sm font-medium text-muted">No projects yet.</p> : projects.map((project) => (
                <article key={project.id} className="rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-ink">{project.name}</h3>
                      <p className="mt-1 text-xs font-bold text-muted">Client: {project.client_name}</p>
                    </div>
                    <button onClick={() => deleteProject(project.id)} className="rounded-md bg-red-50 px-2 py-1 text-xs font-black text-red-600 hover:bg-red-100">Delete</button>
                  </div>
                  {project.description ? <p className="mt-2 text-sm text-slate-600">{project.description}</p> : null}
                  <span className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">{project.status}</span>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
            <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <h2 className="text-xl font-black text-ink">Tickets</h2>
              <div className="grid gap-3 sm:grid-cols-4">
                <input className="h-10 rounded-lg border border-line px-3 text-sm sm:col-span-2" placeholder="Search tickets" value={ticketSearch} onChange={(e) => setTicketSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") loadTickets(); }} />
                <select className="h-10 rounded-lg border border-line px-3 text-sm" value={ticketStatusFilter} onChange={(e) => setTicketStatusFilter(e.target.value)}>
                  <option>All</option>
                  {ticketStatuses.map((item) => <option key={item}>{item}</option>)}
                </select>
                <select className="h-10 rounded-lg border border-line px-3 text-sm" value={ticketPriorityFilter} onChange={(e) => setTicketPriorityFilter(e.target.value)}>
                  <option>All</option>
                  {priorities.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-3">
              {tickets.length === 0 ? <div className="rounded-xl border border-line p-8 text-center text-sm font-bold text-muted">No tickets found.</div> : tickets.map((ticket) => (
                <article key={ticket.id} className="rounded-xl border border-line p-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-black text-ink">{ticket.title}</h3>
                      <p className="mt-1 text-xs font-bold text-muted">Project: {ticket.project.name} • Category: {ticket.category}</p>
                      <p className="mt-3 whitespace-pre-wrap text-sm font-medium text-slate-700">{ticket.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">Priority: {ticket.priority}</span>
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-black text-blue-700">Status: {ticket.status}</span>
                        {ticket.due_date ? <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-700">Due: {ticket.due_date}</span> : null}
                      </div>
                    </div>
                    <div className="flex w-full shrink-0 gap-2 md:w-[150px] md:flex-col">
                      <select className="h-10 flex-1 rounded-lg border border-line px-2 text-sm font-bold" value={ticket.status} onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}>
                        {ticketStatuses.map((item) => <option key={item}>{item}</option>)}
                      </select>
                      <button onClick={() => deleteTicket(ticket.id)} className="h-10 flex-1 rounded-lg bg-danger px-3 text-sm font-black text-white hover:bg-red-700">Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
