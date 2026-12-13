import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { useShopLocation } from '../context/LocationContext';

const cache = new Map();

// The products of the chosen city. For the admin, with all: true: every product with its total stock,
// or those of one warehouse with its stock.
export function useProducts({ all = false, warehouse = '' } = {}) {
    const { ready, warehouseId } = useShopLocation();
    const key = all ? warehouse || 'all' : warehouseId;
    const waiting = !all && !ready;
    const [state, setState] = useState({ key: null, products: [] });
    const [error, setError] = useState('');
    const latest = useRef(0);

    const load = useCallback(async () => {
        if (waiting) return;
        const request = ++latest.current;
        setError('');
        try {
            const data = await api(`/api/products${key && key !== 'all' ? `?warehouse=${key}` : ''}`);
            cache.set(key, data);
            // A slower answer for the previous city is ignored
            if (request === latest.current) setState({ key, products: data });
        } catch (error) {
            if (request === latest.current) setError(error.message);
        }
    }, [key, waiting]);

    useEffect(() => { load(); }, [load]);

    // The last list is shown at once, while a fresh copy loads behind it
    const known = state.key === key ? state.products : cache.get(key);

    return { products: known || [], loading: !known && !error, error, reload: load };
}
