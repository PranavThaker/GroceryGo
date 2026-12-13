import { createContext, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        // Any 401 means the session has ended
        setUnauthorizedHandler(() => setUser(null));
        // The server, not the browser, decides whether we are logged in
        api('/api/auth/session')
            .then(data => setUser(data.user))
            .catch(() => setUser(null))
            .finally(() => setReady(true));
    }, []);

    const login = async (credentials) => {
        const data = await api('/api/auth/login', { method: 'POST', body: credentials });
        setUser(data.user);
    };

    const logout = async () => {
        await api('/api/auth/logout', { method: 'POST' });
        // Full reload clears cart state held by the open page
        window.location.assign('/');
    };

    return (
        <AuthContext.Provider value={{ user, setUser, ready, isLoggedIn: !!user, isAdmin: !!user?.isAdmin, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
