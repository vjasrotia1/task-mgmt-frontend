
import { useEffect, useState } from "react";
import "./App.css";

import Login from "./components/Login";
import Register from "./components/Register";
import { logoutUser, getUserRole } from "./services/authService";
import {
    getAllTasks,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus
} from "./services/taskService";


function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(
        Boolean(localStorage.getItem("token"))
    );
    const [userRole, setUserRole] = useState(getUserRole());

    const [showRegister, setShowRegister] = useState(false);
    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState("");

    const [showAddTask, setShowAddTask] = useState(false);
//This state will control whether the Add Task form is visible.
    const [editingTaskId, setEditingTaskId] = useState(null);
    //This will track which task is currently being edited.
    const [taskForm, setTaskForm] = useState({
        taskName: "",
        taskDescription: "",
        dueDate: "",
        assignedUserId: "",
        priority: "MEDIUM",
    });
    const [searchTerm, setSearchTerm] = useState("");
    //above, will store the text entered in the task search box.

    const [statusFilter, setStatusFilter] = useState("ALL");

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = (task.title || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "ALL" || task.status === statusFilter;

        return matchesSearch && matchesStatus;
    });
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortBy, setSortBy] = useState("createdAt");
    const [sortDirection, setSortDirection] = useState("desc");
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [summaryTasks, setSummaryTasks] = useState([]);
    const [activeTab, setActiveTab] = useState("dashboard");

    //This stores the four values that will be submitted to your backend.
    //useEffect loads the tasks
    useEffect(() => {
        if (!isAuthenticated) return;

        async function loadTasks() {
            setTasksLoading(true);
            setTasksError("");

            try {
                const data = await getAllTasks(
                    currentPage,
                    pageSize,
                    sortBy,
                    sortDirection,
                    userRole
                );
                setTasks(data.content ?? []);
                setTotalPages(data.totalPages ?? 0);
                setTotalElements(data.totalElements ?? 0);
                const allTasksData = await getAllTasks(
                    0,
                    Math.max(data.totalElements ?? 0, 1),
                    sortBy,
                    sortDirection,
                    userRole
                );

                setSummaryTasks(allTasksData.content ?? []);
                console.log("Pagination details:", {
                    pageNumber: data.number,
                    totalPages: data.totalPages,
                    totalElements: data.totalElements,
                    numberOfElements: data.numberOfElements,
                    taskIds: data.content?.map(task => task.id),
                });
                console.log("Tasks received from backend:", data.content);
            } catch (error) {
                setTasksError(error.message);
            } finally {
                setTasksLoading(false);
            }
        }

        loadTasks();
    }, [isAuthenticated, currentPage, pageSize, sortBy, sortDirection,userRole]);
    //This ensures the task list reloads whenever the sorting field or direction changes.
    //This ensures that selecting another page triggers a fresh API request.
    //This fetches the first page of tasks whenever an authenticated user enters the dashboard.

    function handleLogout() {
        logoutUser();
        setUserRole(null);
        setIsAuthenticated(false);
        setShowRegister(false);
    }
    async function handleCreateTask(event) {
        event.preventDefault();

        try {
            if (editingTaskId !== null) {
                await updateTask(editingTaskId, {
                    taskName: taskForm.taskName,
                    description: taskForm.taskDescription,
                    dueDate: taskForm.dueDate,
                    priority: taskForm.priority,
                });
            } else {
                await createTask({
                    ...taskForm,
                    assignedUserId: taskForm.assignedUserId
                        ? Number(taskForm.assignedUserId)
                        : null,
                });
            }

            const data = await getAllTasks(
                currentPage,
                pageSize,
                sortBy,
                sortDirection,
                userRole
            );
            setTasks(data.content ?? []);

            setTaskForm({
                taskName: "",
                taskDescription: "",
                dueDate: "",
                assignedUserId: "",
                priority: "MEDIUM",
            });

            setEditingTaskId(null);
            setShowAddTask(false);
            setTasksError("");
        } catch (error) {
            setTasksError(error.message);
        }
    }
    async function handleDeleteTask(taskId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await deleteTask(taskId);

            const data = await getAllTasks(
                currentPage,
                pageSize,
                sortBy,
                sortDirection,
                userRole
            );
            setTasks(data.content ?? []);
            setTasksError("");
        } catch (error) {
            setTasksError(error.message);
        }
    }
    async function handleStatusChange(taskId, newStatus) {
        try {
            await updateTaskStatus(taskId, newStatus);

            const data = await getAllTasks(
                currentPage,
                pageSize,
                sortBy,
                sortDirection,
                userRole
            );
            setTasks(data.content ?? []);
            setTasksError("");
        } catch (error) {
            setTasksError(error.message);
        }
    }

    if (!isAuthenticated) {
        return showRegister ? (
            <Register onShowLogin={() => setShowRegister(false)} />
        ) : (
            <Login
                onLogin={() => {
                    setUserRole(getUserRole());
                    setIsAuthenticated(true);
                }}
                onShowRegister={() => setShowRegister(true)}
            />
        );
    }

    return (
        <div className="app">
            <aside className="sidebar">
                <h2>TaskFlow</h2>

                <nav>
                    <a
                        href="#dashboard"
                        className={activeTab === "dashboard" ? "active" : ""}
                        onClick={() => setActiveTab("dashboard")}
                    >
                        Dashboard
                    </a>

                    <a
                        href="#tasks"
                        className={activeTab === "tasks" ? "active" : ""}
                        onClick={() => setActiveTab("tasks")}
                    >
                        My Tasks
                    </a>

                    <a
                        href="#profile"
                        className={activeTab === "profile" ? "active" : ""}
                        onClick={() => setActiveTab("profile")}
                    >
                        Profile
                    </a>
                </nav>

                <button className="logout" onClick={handleLogout}>
                    Logout
                </button>
            </aside>

            <main className="main">
                {activeTab === "dashboard" && (
                    <>
                <header className="topbar">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Manage your tasks in one place.</p>
                    </div>
                    <button
                        className="primary-button"
                        onClick={() => setShowAddTask(!showAddTask)}
                    >
                        + Add Task
                    </button>
                </header>


//This calculates the summary from the tasks returned by your backend.
                        <section className="summary">
                            <div className="summary-card">
                                <p>Total Tasks</p>
                                <h2>{totalElements}</h2>
                            </div>
                            <div className="summary-card">
                                <p>To Do</p>
                                <h2>{summaryTasks.filter(task => task.status === "TODO").length}</h2>
                            </div>

                            <div className="summary-card">
                                <p>In Progress</p>
                                <h2>{summaryTasks.filter(task => task.status === "IN_PROGRESS").length}</h2>
                            </div>

                            <div className="summary-card">
                                <p>Completed</p>
                                <h2>{summaryTasks.filter(task => task.status === "DONE").length}</h2>
                            </div>
                        </section>
                    </>
                )}

                {showAddTask && (
                    <section className="tasks add-task-form">
                        <h2>{editingTaskId !== null ? "Edit Task" : "Create New Task"}</h2>

                        <form onSubmit={handleCreateTask}>
                            <input
                                type="text"
                                placeholder="Task name"
                                value={taskForm.taskName}
                                onChange={(e) =>
                                    setTaskForm({ ...taskForm, taskName: e.target.value })
                                }
                                required
                            />

                            <textarea
                                placeholder="Task description"
                                value={taskForm.taskDescription}
                                onChange={(e) =>
                                    setTaskForm({ ...taskForm, taskDescription: e.target.value })
                                }
                            />

                            <label>Due Date</label>
                            <input
                                type="date"
                                value={taskForm.dueDate}
                                onChange={(e) =>
                                    setTaskForm({ ...taskForm, dueDate: e.target.value })
                                }
                                required
                            />

                            <label>
                                Priority:
                                <select
                                    value={taskForm.priority}
                                    onChange={(e) =>
                                        setTaskForm({
                                            ...taskForm,
                                            priority: e.target.value,
                                        })
                                    }
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                </select>
                            </label>

                            <input
                                type="number"
                                placeholder="Assigned User ID (optional)"
                                value={taskForm.assignedUserId}
                                onChange={(e) =>
                                    setTaskForm({ ...taskForm, assignedUserId: e.target.value })
                                }
                            />

                            <button type="submit" className="primary-button">
                                {editingTaskId !== null ? "Update Task" : "Create Task"}
                            </button>
                        </form>
                    </section>
                )}





                {activeTab === "tasks" && (
                <section className="tasks" id="tasks">
                    <h2>Recent Tasks</h2>
                    <div className="sorting-controls">
                        <label>
                            Sort by:
                            <select
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value);
                                    setCurrentPage(0);
                                }}
                            >
                                <option value="createdAt">Created Date</option>
                                <option value="dueDate">Due Date</option>
                                <option value="title">Task Title</option>
                            </select>
                        </label>

                        <label>
                            Direction:
                            <select
                                value={sortDirection}
                                onChange={(e) => {
                                    setSortDirection(e.target.value);
                                    setCurrentPage(0);
                                }}
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>
                        </label>
                    </div>
                    <input
                        type="text"
                        placeholder="Search tasks by title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="DONE">Completed</option>
                    </select>
                    <label>
                        Tasks per page:
                        <select
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(0);
                            }}
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                        </select>
                    </label>

                    {tasksLoading && <p>Loading tasks...</p>}

                    {tasksError && <p className="error-message">{tasksError}</p>}

                    {!tasksLoading && !tasksError && filteredTasks.length === 0 && (
                        <p>
                            {searchTerm ? "No matching tasks found." : "No tasks found."}
                        </p>
                    )}

                    {!tasksLoading && filteredTasks.map(task => (
                        <div className="task-row" key={task.id}>
                            <div>
                                <h3>{task.title}</h3>
                                <p>
                                    Priority: {task.priority || "MEDIUM"}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingTaskId(task.id);
                                        setTaskForm({
                                            taskName: task.title,
                                            taskDescription: task.description || "",
                                            dueDate: task.dueDate || "",
                                            assignedUserId: "",
                                            priority: task.priority || "MEDIUM",
                                        });
                                        setShowAddTask(true);
                                    }}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDeleteTask(task.id)}
                                >
                                    Delete
                                </button>
                                <select
                                    value={task.status}
                                    onChange={(e) =>
                                        handleStatusChange(task.id, e.target.value)
                                    }
                                >
                                    <option value="TODO">To Do</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="DONE">Completed</option>
                                </select>

                                <p>{task.description}</p>
                                <small>
                                    Assigned to: {task.assignedUserName || "Unassigned"}
                                    {" | "}
                                    Created: {task.createdAt
                                    ? new Date(task.createdAt).toLocaleDateString()
                                    : "Not available"}
                                    {" | "}
                                    Due: {task.dueDate || "No due date"}
                                </small>
                            </div>

                            <span className={`status ${
                                task.status === "DONE"
                                    ? "completed"
                                    : task.status === "IN_PROGRESS"
                                        ? "progress"
                                        : "pending"
                            }`}>
                {task.status === "IN_PROGRESS"
                    ? "In Progress"
                    : task.status === "DONE"
                        ? "Completed"
                        : "To Do"}
            </span>
                        </div>
                    ))}
                    <div className="pagination">
                        <button
                            type="button"
                            disabled={currentPage === 0}
                            onClick={() => setCurrentPage(currentPage - 1)}
                        >
                            Previous
                        </button>

                        <span>
        Page {currentPage + 1} of {totalPages}
    </span>

                        <button
                            type="button"
                            disabled={currentPage >= totalPages - 1}
                            onClick={() => {
                                console.log("Next clicked. Current page:", currentPage);
                                setCurrentPage(currentPage + 1);
                            }}
                        >
                            Next
                        </button>
                    </div>
                </section>
                )}
                {activeTab === "profile" && (
                    <section className="tasks">
                        <h2>My Profile</h2>
                        <p>Profile details will appear here.</p>
                    </section>
                )}
                //This displays real task titles, descriptions, assignees, due dates and statuses.
            </main>
        </div>
    );
}

export default App;
