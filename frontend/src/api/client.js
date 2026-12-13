// The only place that talks to the backend
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

let onUnauthorized = () => { };
export const setUnauthorizedHandler = (handler) => { onUnauthorized = handler; };

export async function api(path, { method = 'GET', body } = {}) {
    let response;
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method,
            credentials: 'include',
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            body: body ? JSON.stringify(body) : undefined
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
