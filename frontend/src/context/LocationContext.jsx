import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

const LocationContext = createContext(null);
export const useShopLocation = () => useContext(LocationContext);

const KEY = 'grocerygo.location';
// Further than this from every warehouse means we do not deliver there
const MAX_KM = 60;

const stored = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
        return {};
    }
};

// Distance between two points on the globe
const kilometres = (a, b) => {
    const rad = degrees => degrees * Math.PI / 180;
    const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
        Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
};

// Which city the customer is shopping in. Each city has its own warehouse and stock.
export function LocationProvider({ children }) {
    const { user } = useAuth();
    const [warehouses, setWarehouses] = useState(null);
    const [saved, setSaved] = useState(stored);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [detecting, setDetecting] = useState(false);
    const [notice, setNotice] = useState('');
    const detected = useRef(false);
    const userRef = useRef(user);
    userRef.current = user;

    const refreshWarehouses = useCallback(() => api('/api/warehouses')
        .then(data => setWarehouses(data.warehouses))
        .catch(() => setWarehouses([])), []);
    useEffect(() => { refreshWarehouses(); }, [refreshWarehouses]);

    const update = useCallback(change => setSaved(previous => {
        const next = { ...previous, ...change };
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
    }), []);

    const warehouse = warehouses?.find(w => w._id === saved.warehouseId) || null;
    const enabled = !!warehouses?.length;

    const choose = useCallback((chosen, addressId = '') => {
        update({ warehouseId: chosen._id, addressId });
        setNotice('');
        setPickerOpen(false);
    }, [update]);

    // The warehouse that serves the city written in an address
    const warehouseFor = useCallback(city => {
        const wanted = city.trim().toLowerCase();
        return warehouses?.find(w => [w.city, ...w.aliases].some(name => name.toLowerCase() === wanted)) || null;
    }, [warehouses]);

    // The position stays in the browser: it is only compared with the warehouse cities
    const detect = useCallback((onFound) => {
        if (!navigator.geolocation) {
            setNotice('Your browser cannot share a location. Choose your city below.');
            return;
        }
        setDetecting(true);
        setNotice('');
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            setDetecting(false);
            const here = { lat: coords.latitude, lng: coords.longitude };
            const [nearest] = (warehouses || []).map(w => ({ w, km: kilometres(here, w) })).sort((a, b) => a.km - b.km);
            if (nearest && nearest.km <= MAX_KM) onFound(nearest.w);
            else setNotice('We do not deliver near you yet. You can still choose a city below.');
        }, () => {
            setDetecting(false);
            setNotice('Location was not shared. Choose your city below.');
        }, { timeout: 8000, maximumAge: 600000 });
    }, [warehouses]);

    // First visit: find the city automatically
    useEffect(() => {
        if (!enabled || warehouse || detected.current) return;
        detected.current = true;
        setPickerOpen(true);
        detect(found => {
            update({ warehouseId: found._id });
            // A signed-in customer still gets to pick one of their addresses
            if (!userRef.current) setPickerOpen(false);
        });
    }, [enabled, warehouse, detect, update]);

    // After each login, ask where to deliver
    useEffect(() => {
        if (!enabled) return;
        if (!user) {
            if (saved.askedFor) update({ askedFor: null });
        } else if (saved.askedFor !== user._id) {
            update({ askedFor: user._id });
            setPickerOpen(true);
        }
    }, [enabled, user, saved.askedFor, update]);

    const value = {
        ready: warehouses !== null, enabled, warehouses: warehouses || [], warehouse, warehouseId: warehouse?._id || '', addressId: saved.addressId,
        choose, detect, detecting, notice, warehouseFor, refreshWarehouses,
        pickerOpen: pickerOpen && enabled, openPicker: () => setPickerOpen(true), closePicker: () => setPickerOpen(false)
    };

    return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
