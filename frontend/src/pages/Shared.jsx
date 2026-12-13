import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import AddressText from '../components/AddressText';
import Icon from '../components/Icon';
import { CATEGORY_TINTS } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

// What someone else's share link opens
function Shared() {
    const { token } = useParams();
    const { user, setUser, isLoggedIn } = useAuth();
    const { refresh } = useCart();
    const { warehouseId } = useShopLocation();
    const toast = useToast();
    const navigate = useNavigate();
    const [share, setShare] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isLoggedIn) return;
        api(`/api/shares/${token}${warehouseId ? `?warehouse=${warehouseId}` : ''}`).then(setShare).catch(error => setError(error.message));
    }, [token, isLoggedIn, warehouseId]);

    if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: `/share/${token}` }} />;

    const accept = async () => {
        setBusy(true);
        try {
            const data = await api(`/api/shares/${token}/accept`, { method: 'POST', body: { warehouse: warehouseId } });
            toast(data.message);
            if (share.type === 'cart') {
                await refresh();
                navigate('/cart');
            } else {
                setUser({ ...user, addresses: data.addresses });
                navigate('/profile');
            }
        } catch (error) {
            toast(error.message, true);
            setBusy(false);
        }
    };

    const isCart = share?.type === 'cart';

    return (
        <main className="wrap page" style={{ maxWidth: 760 }}>
            {error && (
                <div className="panel empty">
                    <span className="empty-icon"><Icon name="share" size={26} /></span>
                    <p className="alert" role="alert">{error}</p>
                    <Link to="/products" className="btn btn-primary">Browse products</Link>
                </div>
            )}
            {!share && !error && <div className="spinner" aria-label="Loading" />}
            {share && (
                <>
                    <div className="title-row">
                        <h1><Icon name="share" size={26} />{share.sharedBy} shared {isCart ? 'a cart' : 'an address'}</h1>
                    </div>
                    <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {!isCart && <AddressText address={share.address} />}
                        {isCart && share.items.length === 0 && <p className="muted">These products are no longer available.</p>}
                        {isCart && share.items.map(item => (
                            <div className="order-item" key={`${item.productId}-${item.pack}`}>
                                <img src={imageUrl(item.image)} alt="" style={{ background: CATEGORY_TINTS[item.category], borderRadius: 10 }} onError={showPlaceholder} />
                                <div style={{ flex: '1 1 160px' }}>
                                    <Link to={`/products/${item.productId}`} style={{ fontWeight: 600 }}>{item.name}</Link>
                                    <p className="small muted">{item.pack} · {item.quantity} x ₹{item.price}{item.stock < 1 ? ' · Out of stock' : ''}</p>
                                </div>
                                <span className="mono">₹{item.price * item.quantity}</span>
                            </div>
                        ))}
                        <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={accept} disabled={busy || (isCart && share.items.length === 0)}>
                            <Icon name={isCart ? 'basket' : 'save'} size={18} />{isCart ? 'Add all to my cart' : 'Save to my addresses'}
                        </button>
                    </section>
                </>
            )}
        </main>
    );
}

export default Shared;
