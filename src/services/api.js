//This centralizes API calls and automatically attaches the JWT when available.
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
        });
    } catch (error) {
        throw new Error(
            "Unable to connect to the server. Please try again later.",
            { cause: error }
        );
    }
    //This preserves the original error and satisfies ESLint's preserve-caught-error rule.

    const data = await response.json().catch(() => null);
    if (response.status === 401 && token) {
        localStorage.removeItem("token");
        window.location.hash = "#login";
        window.location.reload();

        throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(
            data?.message || "Something went wrong. Please try again."
        );
    }
    //This will clear an expired token and redirect the user to login when an API request returns 401.

    return data;
}
