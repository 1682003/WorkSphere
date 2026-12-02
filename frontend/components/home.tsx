"use client";

import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";

const projects = [
	{
		name: "Website Redesign",
		description: "Redesign the company website and improve user experience.",
		progress: 75,
		color: "bg-violet-500",
		members: ["AS", "RK", "PM"],
		tasks: 12,
		completed: 9,
	},
	{
		name: "Mobile Application",
		description: "Develop the new mobile application for customers.",
		progress: 45,
		color: "bg-blue-500",
		members: ["JD", "AS", "MK"],
		tasks: 20,
		completed: 9,
	},
	{
		name: "Marketing Campaign",
		description: "Plan and execute the upcoming marketing campaign.",
		progress: 90,
		color: "bg-orange-500",
		members: ["RK", "PM"],
		tasks: 10,
		completed: 9,
	},
];

const initialTasks = [
	{
		id: 1,
		title: "Complete homepage design",
		project: "Website Redesign",
		status: "In Progress",
		priority: "High",
	},
	{
		id: 2,
		title: "Fix authentication issues",
		project: "Mobile Application",
		status: "Pending",
		priority: "High",
	},
	{
		id: 3,
		title: "Review marketing strategy",
		project: "Marketing Campaign",
		status: "Completed",
		priority: "Medium",
	},
	{
		id: 4,
		title: "Update dashboard components",
		project: "Website Redesign",
		status: "In Progress",
		priority: "Medium",
	},
];

const navigation = [
    { name: "Overview", icon: "◫" },
    { name: "Projects", icon: "▦" },
    { name: "My Tasks", icon: "☑" },
    { name: "Team", icon: "♙" },
    { name: "Calendar", icon: "▣" },
    { name: "Settings", icon: "⚙" },
];

function Sidebar({
	active,
	setActive,
	open,
	setOpen,
}: {
	active: string;
	setActive: (value: string) => void;
	open: boolean;
	setOpen: (value: boolean) => void;
}) {
	return (
		<>
			{open && (
				<div
					className="fixed inset-0 z-30 bg-black/40 lg:hidden"
					onClick={() => setOpen(false)}
				/>
			)}

			<aside
				className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
					open ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				<div className="flex h-20 items-center gap-3 border-b border-gray-100 px-6">
					<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
						W
					</div>
					<span className="text-xl font-bold tracking-tight text-gray-900">
						Work<span className="text-indigo-600">Sphere</span>
					</span>
				</div>

				<div className="px-4 py-6">
					<p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
						Workspace
					</p>

					<div className="mb-6 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 font-bold text-indigo-700">
							AC
						</div>
						<div className="min-w-0 flex-1">
							<p className="truncate text-sm font-semibold text-gray-800">
								Acme Corporation
							</p>
							<p className="text-xs text-gray-500">Free Workspace</p>
						</div>
						<span className="text-gray-400">⌄</span>
					</div>

					<p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
						Menu
					</p>

					<nav className="space-y-1">
						{navigation.map((item) => (
							<button
								key={item.name}
								onClick={() => {
									setActive(item.name);
									setOpen(false);
								}}
								className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
									active === item.name
										? "bg-indigo-50 text-indigo-700"
										: "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
								}`}
							>
								<span className="w-6 text-center text-lg">{item.icon}</span>
								{item.name}
								{item.name === "My Tasks" && (
									<span className="ml-auto rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
										4
									</span>
								)}
							</button>
						))}
					</nav>
				</div>

				<div className="mt-auto border-t border-gray-100 p-4">
					<button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-500 hover:bg-gray-50">
						<span className="text-lg">⚙</span>
						Settings
					</button>

					<div className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-700">
							AM
						</div>
						<div className="min-w-0 flex-1">
							<p className="truncate text-sm font-semibold text-gray-800">
								Admin Member
							</p>
							<p className="text-xs text-gray-500">Project Manager</p>
						</div>
						<span className="text-gray-400">⋯</span>
					</div>
				</div>
			</aside>
		</>
	);
}

function StatCard({
	title,
	value,
	change,
	icon,
}: {
	title: string;
	value: string;
	change: string;
	icon: string;
}) {
	return (
		<div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
			<div className="flex items-center justify-between">
				<p className="text-sm font-medium text-gray-500">{title}</p>
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
					{icon}
				</div>
			</div>
			<h3 className="mt-4 text-3xl font-bold text-gray-900">{value}</h3>
			<p className="mt-2 text-xs font-medium text-emerald-600">{change}</p>
		</div>
	);
}

function getTaskStatusClass(status: string) {
	if (status === "Completed") return "bg-green-50 text-green-700";
	if (status === "In Progress") return "bg-blue-50 text-blue-700";
	return "bg-gray-100 text-gray-600";
}

function ProjectsPage() {
    type Project = {
        id: number;
        name: string;
        description: string;
        status: string;
        priority: string;
        progress: number;
        version: number;
    };

    const [projects, setProjects] = useState<Project[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function loadProjects() {
        try {

            const response = await fetch("/api/projects");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load projects.");
            }

            setProjects(data.projects);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
    let cancelled = false;

    async function fetchProjects() {
        try {
            const response = await fetch("/api/projects");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load projects.");
            }

            if (!cancelled) {
                setProjects(data.projects);
                setError("");
            }
        } catch (err) {
            if (!cancelled) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            }
        } finally {
            if (!cancelled) {
                setLoading(false);
            }
        }
    }

    fetchProjects();

    return () => {
        cancelled = true;
    };
}, []);

    function resetForm() {
        setName("");
        setDescription("");
        setPriority("Medium");
        setEditingId(null);
        setShowForm(false);
        setError("");
    }

    function editProject(project: Project) {
        setEditingId(project.id);
        setName(project.name);
        setDescription(project.description);
        setPriority(project.priority);
        setShowForm(true);
        setError("");
    }

async function saveProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) {
        setError("Project name is required.");
        return;
    }

    try {
        setSaving(true);
        setError("");

        const editingProject = editingId
            ? projects.find((project) => project.id === editingId)
            : null;

        if (editingId && !editingProject) {
            throw new Error("Project not found. Please reload the page.");
        }

        const url = editingId
            ? `/api/projects/${editingId}`
            : "/api/projects";

        const response = await fetch(url, {
            method: editingId ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name,
                description,
                priority,
                ...(editingProject
                    ? { expectedVersion: editingProject.version }
                    : {}),
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to save project.");
        }

        resetForm();
        await loadProjects();
    } catch (err) {
        setError(
            err instanceof Error ? err.message : "Something went wrong."
        );
    } finally {
        setSaving(false);
    }
}

    async function deleteProject(id: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            setError("");

            const response = await fetch(`/api/projects/${id}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to delete project.");
            }

            await loadProjects();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        }
    }

    return (
        <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Projects
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage and track all your workspace projects.
                    </p>
                </div>

                <button
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                        } else {
                            setShowForm(true);
                            setEditingId(null);
                            setError("");
                        }
                    }}
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    + Create Project
                </button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {showForm && (
                <form
                    onSubmit={saveProject}
                    className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                    <h2 className="text-lg font-bold text-gray-900">
                        {editingId ? "Edit Project" : "Create New Project"}
                    </h2>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Project Name
                        </label>
                        <input
                            required
                            maxLength={100}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter project name"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Description
                        </label>
                        <textarea
                            maxLength={500}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe your project"
                            rows={3}
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Priority
                        </label>
                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                        >
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Project"
                                    : "Save Project"}
                        </button>

                        <button
                            type="button"
                            onClick={resetForm}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">Total Projects</p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                        {projects.length}
                    </h2>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">In Progress</p>
                    <h2 className="mt-2 text-3xl font-bold text-blue-600">
                        {projects.filter(
                            (p) => p.status === "In Progress"
                        ).length}
                    </h2>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">Completed</p>
                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {projects.filter(
                            (p) => p.status === "Completed"
                        ).length}
                    </h2>
                </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white">
                <div className="border-b border-gray-100 p-5">
                    <h2 className="font-bold text-gray-900">All Projects</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Your workspace project overview.
                    </p>
                </div>

                <div className="divide-y divide-gray-100">

                    {loading ? (
                        <p className="p-8 text-center text-gray-500">
                            Loading projects...
                        </p>
                    ) : projects.length === 0 ? (
                        <p className="p-8 text-center text-gray-500">
                            No projects found. Create your first project.
                        </p>
                    ) : (
                        projects.map((project) => (
                            <div
                                key={project.id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                            >
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-lg font-bold text-indigo-700">
                                    {project.name.charAt(0)}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold text-gray-900">
                                        {project.name}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {project.description}
                                    </p>

                                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-indigo-500"
                                            style={{
                                                width: `${project.progress}%`,
                                            }}
                                        />
                                    </div>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {project.progress}% completed
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                        {project.priority}
                                    </span>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getTaskStatusClass(
                                            project.status
                                        )}`}
                                    >
                                        {project.status}
                                    </span>

                                    <button
                                        onClick={() => editProject(project)}
                                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteProject(project.id)}
                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}

                </div>
            </div>
        </div>
    );
}

function MyTasksPage() {
    type Task = {
        id: number;
        title: string;
        project: string;
        priority: string;
        status: string;
        assigned_to: string | null;
    };

    type Project = {
        id: number;
        name: string;
    };

    type Member = {
        email: string;
        role: string;
    };

    const [filter, setFilter] = useState("All");
    const [tasks, setTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [members, setMembers] = useState<Member[]>([]);
    const [isManager, setIsManager] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    const [title, setTitle] = useState("");
    const [project, setProject] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [assignedTo, setAssignedTo] = useState("");

    const filters = ["All", "Pending", "In Progress", "Completed"];

    async function loadTasks() {
        const response = await fetch("/api/tasks");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to load tasks.");
        }

        setTasks(data.tasks);
    }

    useEffect(() => {
        let cancelled = false;

        async function initialize() {
            try {
                const [meResponse, taskResponse, projectResponse] =
                    await Promise.all([
                        fetch("/api/auth/me"),
                        fetch("/api/tasks"),
                        fetch("/api/projects"),
                    ]);

                const meData = await meResponse.json();
                const taskData = await taskResponse.json();
                const projectData = await projectResponse.json();

                if (!meResponse.ok || !taskResponse.ok || !projectResponse.ok) {
                    throw new Error(
                        taskData.error ||
                        projectData.error ||
                        meData.error ||
                        "Unable to load task information."
                    );
                }

                if (cancelled) return;

                setIsManager(
                    ["platform_admin", "organization_owner", "project_manager"]
                        .includes(meData.user?.role)
                );

                setTasks(taskData.tasks);
                setProjects(projectData.projects);

                if (projectData.projects.length > 0) {
                    setProject(projectData.projects[0].name);
                }

                const manager =
                    ["platform_admin", "organization_owner", "project_manager"]
                        .includes(meData.user?.role);

                if (manager) {
                    const memberResponse = await fetch("/api/team/members");
                    const memberData = await memberResponse.json();

                    if (!memberResponse.ok) {
                        throw new Error(
                            memberData.error || "Unable to load team members."
                        );
                    }

                    if (!cancelled) {
                        setMembers(memberData.members);
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        initialize();

        return () => {
            cancelled = true;
        };
    }, []);

    async function createTask(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!title.trim() || !project) {
            setError("Please enter a task title and select a project.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title,
                    project,
                    priority,
                    assignedTo: assignedTo || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to create task.");
            }

            setTitle("");
            setPriority("Medium");
            setAssignedTo("");
            setShowForm(false);

            await loadTasks();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    async function updateStatus(id: number, currentStatus: string) {
        const newStatus =
            currentStatus === "Completed" ? "Pending" : "Completed";

        try {
            setError("");

            const response = await fetch(`/api/tasks/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status: newStatus }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to update task.");
            }

            await loadTasks();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        }
    }

    async function changeAssignee(id: number, email: string) {
        try {
            setError("");

            const response = await fetch(`/api/tasks/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    assignedTo: email || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to assign task.");
            }

            await loadTasks();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        }
    }

    const filteredTasks =
        filter === "All"
            ? tasks
            : tasks.filter((task) => task.status === filter);

    return (
        <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        My Tasks
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage assigned tasks and track progress.
                    </p>
                </div>

                {isManager && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        {showForm ? "Cancel" : "+ Create Task"}
                    </button>
                )}
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {showForm && isManager && (
                <form
                    onSubmit={createTask}
                    className="space-y-4 rounded-2xl border bg-white p-6"
                >
                    <h2 className="text-xl font-bold text-gray-900">
                        Create New Task
                    </h2>

                    <input
                        required
                        maxLength={150}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter task title"
                        className="w-full rounded-lg border p-3 text-sm"
                    />

                    <select
                        value={project}
                        onChange={(e) => setProject(e.target.value)}
                        required
                        className="w-full rounded-lg border p-3 text-sm"
                    >
                        {projects.map((item) => (
                            <option key={item.id} value={item.name}>
                                {item.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full rounded-lg border p-3 text-sm"
                    >
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                    </select>

                    <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        className="w-full rounded-lg border p-3 text-sm"
                    >
                        <option value="">Unassigned</option>

                        {members.map((member) => (
                            <option key={member.email} value={member.email}>
                                {member.email}
                            </option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        disabled={saving || projects.length === 0}
                        className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {saving ? "Creating..." : "Create Task"}
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-2xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Total Tasks</p>
                    <h2 className="mt-2 text-3xl font-bold">{tasks.length}</h2>
                </div>

                <div className="rounded-2xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Pending Tasks</p>
                    <h2 className="mt-2 text-3xl font-bold text-orange-500">
                        {tasks.filter((t) => t.status === "Pending").length}
                    </h2>
                </div>

                <div className="rounded-2xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Completed Tasks</p>
                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {tasks.filter((t) => t.status === "Completed").length}
                    </h2>
                </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white">
                <div className="flex flex-wrap gap-2 border-b p-5">
                    {filters.map((item) => (
                        <button
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium ${
                                filter === item
                                    ? "bg-indigo-600 text-white"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                <div className="divide-y divide-gray-100">
                    {loading ? (
                        <p className="p-8 text-center text-gray-500">
                            Loading tasks...
                        </p>
                    ) : filteredTasks.length === 0 ? (
                        <p className="p-8 text-center text-gray-500">
                            No tasks found.
                        </p>
                    ) : (
                        filteredTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {task.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {task.project}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Assigned to: {task.assigned_to || "Nobody"}
                                    </p>

                                    {isManager && (
                                        <select
                                            aria-label={`Assign ${task.title}`}
                                            value={task.assigned_to || ""}
                                            onChange={(e) =>
                                                changeAssignee(
                                                    task.id,
                                                    e.target.value
                                                )
                                            }
                                            className="mt-3 rounded-lg border p-2 text-xs"
                                        >
                                            <option value="">Unassigned</option>

                                            {members.map((member) => (
                                                <option
                                                    key={member.email}
                                                    value={member.email}
                                                >
                                                    {member.email}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                                        {task.priority}
                                    </span>

                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                        {task.status}
                                    </span>

                                    <button
                                        onClick={() =>
                                            updateStatus(task.id, task.status)
                                        }
                                        className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                                    >
                                        {task.status === "Completed"
                                            ? "Undo"
                                            : "Complete"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
function TeamPage() {
  const [members, setMembers] = useState([
    {
      id: 1,
      name: "John Smith",
      email: "john@worksphere.com",
      role: "Admin",
      status: "Active",
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah@worksphere.com",
      role: "Project Manager",
      status: "Active",
    },
    {
      id: 3,
      name: "Mike Wilson",
      email: "mike@worksphere.com",
      role: "Team Member",
      status: "Active",
    },
    {
      id: 4,
      name: "Emily Davis",
      email: "emily@worksphere.com",
      role: "Team Member",
      status: "Pending",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Team Member");

  function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) return;

    setMembers((previous) => [
      ...previous,
      {
        id: Date.now(),
        name,
        email,
        role,
        status: "Active",
      },
    ]);

    setName("");
    setEmail("");
    setRole("Team Member");
    setShowForm(false);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Team Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your workspace members and their roles.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Members"
          value={String(members.length)}
          change="Workspace members"
          icon="♙"
        />
        <StatCard
          title="Active Members"
          value={String(members.filter((m) => m.status === "Active").length)}
          change="Currently active"
          icon="✓"
        />
        <StatCard
          title="Pending Invitations"
          value={String(members.filter((m) => m.status === "Pending").length)}
          change="Awaiting response"
          icon="✉"
        />
      </div>

      {showForm && (
        <form
          onSubmit={addMember}
          className="space-y-4 rounded-2xl border bg-white p-6"
        >
          <h2 className="text-lg font-bold text-gray-900">
            Add New Member
          </h2>

          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded-lg border p-3 text-sm"
          />

          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full rounded-lg border p-3 text-sm"
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border p-3 text-sm"
          >
            <option>Team Member</option>
            <option>Project Manager</option>
            <option>Admin</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Add to Team
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border bg-white">
        <div className="border-b p-5">
          <h2 className="font-bold text-gray-900">All Team Members</h2>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your workspace members.
          </p>
        </div>

        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="p-5">Member</th>
              <th className="p-5">Role</th>
              <th className="p-5">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="p-5">
                  <p className="font-semibold text-gray-900">
                    {member.name}
                  </p>
                  <p className="mt-1 text-gray-500">{member.email}</p>
                </td>

                <td className="p-5 text-gray-600">{member.role}</td>

                <td className="p-5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      member.status === "Active"
                        ? "bg-green-50 text-green-700"
                        : "bg-yellow-50 text-yellow-700"
                    }`}
                  >
                    {member.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(30);
  const [events, setEvents] = useState([
    { id: 1, date: 3, title: "Website Design Review", type: "Meeting" },
    { id: 2, date: 8, title: "Mobile App Deadline", type: "Deadline" },
    { id: 3, date: 12, title: "Team Meeting", type: "Meeting" },
    { id: 4, date: 18, title: "Marketing Campaign Review", type: "Task" },
    { id: 5, date: 24, title: "Project Submission", type: "Deadline" },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("30");
  const [type, setType] = useState("Task");

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  const selectedEvents = events.filter(
    (event) => event.date === selectedDate
  );

  function addEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) return;

    setEvents((previous) => [
      ...previous,
      {
        id: Date.now(),
        date: Number(date),
        title,
        type,
      },
    ]);

    setSelectedDate(Number(date));
    setTitle("");
    setShowForm(false);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendar</h1>
          <p className="mt-2 text-sm text-gray-500">
            Track your meetings, tasks and project deadlines.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Event
        </button>
      </div>

      {showForm && (
        <form onSubmit={addEvent} className="space-y-4 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Create New Event</h2>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            className="w-full rounded-lg border p-3 text-sm"
          />

          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border p-3 text-sm"
          >
            {days.map((day) => (
              <option key={day} value={day}>
                November {day}, 2026
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border p-3 text-sm"
          >
            <option>Task</option>
            <option>Meeting</option>
            <option>Deadline</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Save Event
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              November 2026
            </h2>
            <span className="text-sm text-gray-500">Select a date</span>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-2 text-xs font-bold text-gray-500">
                {day}
              </div>
            ))}

            {Array.from({ length: 0 }).map((_, i) => (
              <div key={i} />
            ))}

            {days.map((day) => {
              const hasEvent = events.some((event) => event.date === day);

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(day)}
                  className={`relative rounded-xl py-3 text-sm font-medium transition ${
                    selectedDate === day
                      ? "bg-indigo-600 text-white"
                      : "text-gray-700 hover:bg-indigo-50"
                  }`}
                >
                  {day}
                  {hasEvent && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-green-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-bold text-gray-900">
            November {selectedDate}
          </h2>
          <p className="mt-1 text-sm text-gray-500">Scheduled events</p>

          <div className="mt-5 space-y-3">
            {selectedEvents.length > 0 ? (
              selectedEvents.map((event) => (
                <div key={event.id} className="rounded-xl bg-indigo-50 p-4">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  <p className="mt-2 text-xs font-medium text-indigo-600">
                    {event.type}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                No events scheduled for this date.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
function SettingsPage() {
  const [workspace, setWorkspace] = useState("Acme Corporation");
  const [email, setEmail] = useState("admin@worksphere.com");
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage your workspace and account preferences.
        </p>
      </div>

      <form onSubmit={saveSettings} className="space-y-6">
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Workspace Settings
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update your organization information.
          </p>

          <label className="mt-5 block text-sm font-medium text-gray-700">
            Workspace Name
          </label>
          <input
            value={workspace}
            onChange={(e) => {
              setWorkspace(e.target.value);
              setSaved(false);
            }}
            className="mt-2 w-full rounded-lg border p-3 text-sm"
          />
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Account Settings
          </h2>

          <label className="mt-5 block text-sm font-medium text-gray-700">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSaved(false);
            }}
            className="mt-2 w-full rounded-lg border p-3 text-sm"
          />
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Notification Preferences
          </h2>

          <label className="mt-5 flex items-center gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => {
                setNotifications(e.target.checked);
                setSaved(false);
              }}
              className="h-4 w-4 accent-indigo-600"
            />
            Receive email notifications
          </label>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Settings
          </button>

          {saved && (
            <span className="text-sm font-medium text-green-600">
              Settings saved successfully!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
export function Home({
  initialActive = "Overview",
}: {
  initialActive?: string;
}) {
  const router = useRouter();
  const [active] = useState(initialActive);
  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.replace("/login");
        router.refresh();
      } else {
        alert("Logout failed. Please try again.");
      }
    } catch {
      alert("Something went wrong. Please try again.");
    }
  }
  function setActive(value: string) {
    const routes: Record<string, string> = {
      Overview: "/dashboard",
      Projects: "/projects",
      "My Tasks": "/tasks",
      Team: "/team",
      Calendar: "/calendar",
      Settings: "/settings",
    };

    router.push(routes[value] || "/dashboard");
  }
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState(initialTasks);

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  function toggleTask(id: number) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === "Completed" ? "Pending" : "Completed",
            }
          : task
      )
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        active={active}
        setActive={setActive}
        open={menuOpen}
        setOpen={setMenuOpen}
      />

      <main className="min-w-0 flex-1">
        {/* Top Navigation */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-xl text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              ☰
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {active}
              </h2>
              <p className="hidden text-xs text-gray-500 sm:block">
                Workspace / {active}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center rounded-xl border border-gray-200 px-3 py-2 md:flex">
              <span className="mr-2 text-gray-400">⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-36 bg-transparent text-sm outline-none lg:w-48"
              />
            </div>

            <button
              className="relative rounded-xl p-2 text-xl text-gray-500 hover:bg-gray-100"
              aria-label="Notifications"
            >
              ♧
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <button
  onClick={handleLogout}
  className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
>
  Logout
</button>
          </div>
        </header>

{active === "Projects" ? (
  <ProjectsPage />
) : active === "My Tasks" ? (
  <MyTasksPage />
) : active === "Team" ? (
  <TeamPage />
) : active === "Calendar" ? (
  <CalendarPage />
) : active === "Settings" ? (
  <SettingsPage />
) : (
  <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
          {/* Welcome */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Good morning, Admin! 👋
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Here&apos;s what&apos;s happening with your workspace today.
              </p>
            </div>

            <button
              onClick={() => setActive("Projects")}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              + Create New Project
            </button>
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Projects"
              value="24"
              change="+12% from last month"
              icon="▦"
            />
            <StatCard
              title="Active Tasks"
              value="128"
              change="+8% from last month"
              icon="☑"
            />
            <StatCard
              title="Team Members"
              value="18"
              change="+3 new members"
              icon="♙"
            />
            <StatCard
              title="Completed Tasks"
              value="86"
              change="+18% from last month"
              icon="✓"
            />
          </section>

          {/* Projects */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Recent Projects
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Track progress across your workspace.
                </p>
              </div>
              <button
                onClick={() => setActive("Projects")}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View all →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`h-11 w-11 rounded-xl ${project.color} flex items-center justify-center text-lg font-bold text-white`}
                    >
                      {project.name.charAt(0)}
                    </div>
                    <button className="text-xl text-gray-400">⋯</button>
                  </div>

                  <h3 className="mt-5 font-bold text-gray-900">
                    {project.name}
                  </h3>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
                    {project.description}
                  </p>

                  <div className="mt-5 flex justify-between text-xs">
                    <span className="font-medium text-gray-500">
                      Progress
                    </span>
                    <span className="font-bold text-gray-800">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${project.color}`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <div className="flex -space-x-2">
                      {project.members.map((member) => (
                        <div
                          key={member}
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-xs font-bold text-indigo-700"
                        >
                          {member}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">
                      {project.completed}/{project.tasks} tasks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tasks */}
          <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-gray-900">My Tasks</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Keep track of your assigned tasks.
                </p>
              </div>
              <button
                onClick={() => setActive("My Tasks")}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                View all tasks
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Task</th>
                    <th className="px-5 py-4 font-semibold">Project</th>
                    <th className="px-5 py-4 font-semibold">Priority</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {task.title}
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {task.project}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            task.priority === "High"
                              ? "bg-red-50 text-red-600"
                              : "bg-yellow-50 text-yellow-700"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            task.status === "Completed"
                              ? "bg-green-50 text-green-700"
                              : task.status === "In Progress"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {task.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => toggleTask(task.id)}
                          className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          {task.status === "Completed" ? "Undo" : "Complete"}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredTasks.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-8 text-center text-gray-500"
                      >
                        No tasks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottom */}
          <footer className="flex flex-col justify-between gap-2 border-t border-gray-200 pt-5 text-xs text-gray-400 sm:flex-row">
            <p>© 2026 WorkSphere. All rights reserved.</p>
            <p>Manage your work. Empower your team.</p>
          </footer>
        </div> ) }
      </main>
    </div>
  );
}
export default function Page() {
  return <Home initialActive="Overview" />;
}
