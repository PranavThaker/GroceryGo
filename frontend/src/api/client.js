// The only place that talks to the backend
// A built copy is served by the backend itself, so it calls its own address
export const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

let onUnauthorized = () => { };
export const setUnauthorizedHandler = (handler) => { onUnauthorized = handler; };

// body is sent as JSON; file is sent as it is, for photo uploads
export async function api(path, { method = 'GET', body, file } = {}) {
    let response;
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method,
            credentials: 'include',
            headers: body || file ? { 'Content-Type': file ? file.type : 'application/json' } : undefined,
            body: file || (body ? JSON.stringify(body) : undefined)
        });
    } catch (error) {
        throw new Error('Network error. Please check if the server is running.');
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        if (response.status === 401) onUnauthorized();
        throw new Error(data?.message || 'Request failed');
    }
    return data;
}
