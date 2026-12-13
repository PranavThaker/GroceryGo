import { useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Star } from './Stars';

// The customer's own rating of a product. Tapping a star saves it.
function StarRating({ productId, value, onSaved }) {
    const toast = useToast();
    // The star just tapped, shown while it is being saved
    const [pending, setPending] = useState(null);
    const shown = pending ?? value ?? 0;

    const rate = async rating => {
        setPending(rating);
        try {
            const data = await api(`/api/products/${productId}/review`, { method: 'PUT', body: { rating } });
            toast(data.message);
            await onSaved();
        } catch (error) {
            toast(error.message, true);
        } finally {
            setPending(null);
        }
    };

    return (
        <div className="star-input" role="group" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map(n => (
                <button type="button" key={n} className={n <= shown ? '' : 'off'} aria-label={`Rate ${n} ${n === 1 ? 'star' : 'stars'}`} aria-pressed={n === value}
                    disabled={pending !== null} onClick={() => rate(n)}>
                    <Star size={28} />
                </button>
            ))}
        </div>
    );
}

export default StarRating;
