import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

// Loads a path, and again whenever it changes. The old data stays on screen meanwhile.
export function useApi(path) {
    const [state, setState] = useState({ data: null, error: '', loading: true });
    const latest = useRef(0);

    const load = useCallback(async () => {
        if (!path) return;
        const request = ++latest.current;
        setState(current => ({ ...current, loading: true }));
        try {
            const data = await api(path);
            // A slower answer to an earlier choice is ignored
            if (request === latest.current) setState({ data, error: '', loading: false });
        } catch (error) {
            if (request === latest.current) setState(current => ({ ...current, error: error.message, loading: false }));
        }
    }, [path]);

    useEffect(() => { load(); }, [load]);

    return { ...state, reload: load };
}

// The value once it has stopped changing, so typing does not send a request for every letter
export function useSettled(value, delay = 300) {
    const [settled, setSettled] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return settled;
}

// A query string from the values that are set
export const query = values => new URLSearchParams(Object.entries(values).filter(([, value]) => value)).toString();
