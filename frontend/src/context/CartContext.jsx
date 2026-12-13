import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';
import { useShopLocation } from './LocationContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// The single copy of the cart, shared by the navbar, product cards and cart page
export function CartProvider({ children }) {
    const { isLoggedIn } = useAuth();
    // Stock in the cart is that of the chosen city
    const { warehouseId } = useShopLocation();
    const [items, setItems] = useState([]);
    const latestRequest = useRef(0);

    const refresh = useCallback(async () => {
        const request = ++latestRequest.current;
        if (!isLoggedIn) {
            setItems([]);
            return;
        }
        try {
            const data = await api(`/api/cart${warehouseId ? `?warehouse=${warehouseId}` : ''}`);
            // A slower, older response must not overwrite a newer one
            if (request === latestRequest.current) setItems(data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    }, [isLoggedIn, warehouseId]);

    useEffect(() => { refresh(); }, [refresh]);

    // Changes throw on failure, so each screen decides how to show the error
    const change = async (path, options) => {
        await api(path, options);
        await refresh();
    };
    // A cart line is one product in one pack size
    const addItem = (productId, { pack = '', quantity = 1 } = {}) => change('/api/cart', { method: 'POST', body: { productId, pack, quantity, warehouse: warehouseId } });
    const setQuantity = (line, quantity) => change(`/api/cart/${line.product._id}`, { method: 'PUT', body: { quantity, pack: line.pack } });
    const removeItem = (line) => change(`/api/cart/${line.product._id}?pack=${encodeURIComponent(line.pack)}`, { method: 'DELETE' });

    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <CartContext.Provider value={{ items, count, total, refresh, addItem, setQuantity, removeItem }}>
            {children}
        </CartContext.Provider>
    );
}
