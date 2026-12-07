//This reuses your existing apiRequest() function, which automatically attaches the JWT token.
import { apiRequest } from "./api";


export async function getAllTasks(
    page = 0,
    size = 10,
    sortByColumn = "createdAt",
    directionCriteria = "desc"
) {
    return apiRequest(
        `/api/tasks/my?pageNumber=${page}&pageSize=${size}&sortBy=${sortByColumn}&sortingDirection=${directionCriteria}`
    );
}

export async function createTask(taskData) {
    return apiRequest("/api/tasks", {
        method: "POST",
        body: JSON.stringify(taskData),
    });
}
export async function updateTask(taskId, taskData) {
    return apiRequest(`/api/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify(taskData),
    });
}
export async function deleteTask(taskId) {
    return apiRequest(`/api/tasks/${taskId}`, {
        method: "DELETE",
    });
}
export async function updateTaskStatus(taskId, status) {
    return apiRequest(`/api/tasks/${taskId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
}
