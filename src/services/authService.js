//This gives us registration, login and logout functions using your actual backend endpoints.
import { apiRequest } from "./api";

export async function registerUser(userData) {
    return apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
    });
}

export async function loginUser(credentials) {
    const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
    });

    localStorage.setItem("token", data.token);

    return data;
}

export function logoutUser() {
    localStorage.removeItem("token");
}
