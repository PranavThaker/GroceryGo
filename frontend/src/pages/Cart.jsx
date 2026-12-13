import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import AddressForm from '../components/AddressForm';
import AddressText from '../components/AddressText';
import Icon from '../components/Icon';
import ShareButton from '../components/ShareButton';
import { CATEGORY_TINTS } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

function Cart() {
    const { user, isLoggedIn } = useAuth();
    const { items, count, total, refresh, setQuantity, removeItem } = useCart();
    const toast = useToast();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [checkout, setCheckout] = useState(false);
    const [chosen, setChosen] = useState('');
    const [adding, setAdding] = useState(false);
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState('');
    const { enabled, warehouse, addressId: pickedId, choose, warehouseFor } = useShopLocation();

    const addresses = user?.addresses || [];
    // Starts with the address picked for delivery, or one in the chosen city
    const selected = addresses.find(a => a._id === chosen) || addresses.find(a => a._id === pickedId) ||
        addresses.find(a => enabled && warehouseFor(a.city)?._id === warehouse?._id) || addresses[0];
    const addressId = selected?._id;
    const serving = selected && enabled ? warehouseFor(selected.city) : null;
    const unserved = enabled && !!selected && !serving;

    // Checking out to another city shows that city's stock
    useEffect(() => {
        if (checkout && serving && serving._id !== warehouse?._id) choose(serving, addressId);
        // Only a change of address moves the city, so it can still be changed from the header
    }, [checkout, addressId]);

    // Prices and stock may have changed since the cart was last read
    useEffect(() => { refresh().finally(() => setLoading(false)); }, [refresh]);

    if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: '/cart' }} />;

    const run = change => change.catch(error => toast(error.message, true));

    const placeOrder = async () => {
        setPlacing(true);
        setError('');
        try {
            await api('/api/orders', { method: 'POST', body: { addressId } });
            await refresh();
            toast('Order placed. Pay cash when it arrives.');
            navigate('/profile');
        } catch (error) {
            setError(error.message);
            refresh();
        } finally {
            setPlacing(false);
        }
    };

    return (
        <main className="wrap page">
            <div className="title-row"><h1><Icon name="basket" size={28} />Your Cart</h1><p className="muted">{count} {count === 1 ? 'item' : 'items'}</p></div>

            {loading && items.length === 0 && <div className="spinner" aria-label="Loading" />}
            {!loading && items.length === 0 && (
                <div className="panel empty">
                    <span className="empty-icon"><Icon name="basket" size={26} /></span>
                    <h2>Your cart is empty</h2>
                    <p className="muted">Add some fresh produce and it will appear here.</p>
                    <Link to="/products" className="btn btn-primary"><Icon name="grid" size={18} />Continue Shopping</Link>
                </div>
            )}

            {items.length > 0 && (
                <div className="two-col">
                    <section className="wide" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="panel" style={{ padding: 0 }}>
                            {items.map(line => (
                                <div className="line" key={`${line.product._id}-${line.pack}`}>
                                    <Link to={`/products/${line.product._id}`} style={{ background: CATEGORY_TINTS[line.product.category], borderRadius: 10 }}>
                                        <img src={imageUrl(line.product.images[0])} alt={line.product.name} onError={showPlaceholder} />
                                    </Link>
                                    <div style={{ flex: '1 1 180px' }}>
                                        <Link to={`/products/${line.product._id}`} className="card-title">{line.product.name}</Link>
                                        <p className="small muted">{line.packLabel} · ₹{line.price} each</p>
                                        {line.quantity > line.stock && <p className="small" style={{ color: 'var(--danger)', fontWeight: 600 }}>{line.stock > 0 ? `Only ${line.stock} left` : warehouse ? `Not available in ${warehouse.city}` : 'Out of stock'}</p>}
                                    </div>
                                    <div className="stepper">
                                        <button type="button" aria-label="Decrease quantity" disabled={line.quantity <= 1} onClick={() => run(setQuantity(line, line.quantity - 1))}>−</button>
                                        <span>{line.quantity}</span>
                                        <button type="button" aria-label="Increase quantity" disabled={line.quantity >= line.stock} onClick={() => run(setQuantity(line, line.quantity + 1))}>+</button>
                                    </div>
                                    <span className="mono" style={{ minWidth: 72, textAlign: 'right' }}>₹{line.price * line.quantity}</span>
                                    <button type="button" className="icon-btn danger" aria-label={`Remove ${line.product.name}`} onClick={() => run(removeItem(line))}><Icon name="trash" size={18} /></button>
                                </div>
                            ))}
                        </div>
                        <div className="row between" style={{ alignItems: 'flex-start' }}>
                            <Link to="/products" className="link-btn"><Icon name="back" size={18} />Continue Shopping</Link>
                            {/* A new key drops the old link once the cart changes */}
                            <ShareButton key={items.map(line => `${line.product._id}${line.pack}${line.quantity}`).join()} body={{ type: 'cart' }}>Share cart</ShareButton>
                        </div>

                        {checkout && (
                            <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <h2><Icon name="pin" size={22} />Delivery address</h2>
                                {addresses.map(address => (
                                    <label className={`address-card pick${address._id === addressId ? ' on' : ''}`} key={address._id}>
                                        <input type="radio" name="address" checked={address._id === addressId} onChange={() => setChosen(address._id)} />
                                        <span className="badge">{address.label}</span>
                                        <AddressText address={address} />
                                    </label>
                                ))}
                                {adding || addresses.length === 0 ? (
                                    <AddressForm onSaved={address => { setChosen(address._id); setAdding(false); }} onCancel={addresses.length ? () => setAdding(false) : undefined} />
                                ) : (
                                    <button type="button" className="link-btn" onClick={() => setAdding(true)}><Icon name="plus" size={18} />Add a new address</button>
                                )}
                            </div>
                        )}
                    </section>

                    <section className="narrow summary">
                        <h2><Icon name="receipt" size={24} />Order Summary</h2>
                        <p className="sum"><span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span><strong>₹{total}</strong></p>
                        <p className="sum"><span className="row" style={{ gap: 6 }}><Icon name="truck" size={16} />Shipping</span><strong style={{ color: 'var(--sun)' }}>Free</strong></p>
                        <p className="sum" style={{ fontSize: 18 }}><span>Total</span><strong style={{ fontSize: 24 }}>₹{total}</strong></p>

                        {!checkout ? (
                            <button type="button" className="btn btn-sun btn-block" onClick={() => setCheckout(true)}>
                                Proceed to Checkout<Icon name="arrow" size={18} />
                            </button>
                        ) : (
                            <>
                                <p className="small" style={{ color: 'var(--pale)' }}>Payment: cash on delivery.</p>
                                {unserved && <p className="alert" role="alert">We don't deliver to {selected.city} yet. Choose another address.</p>}
                                {error && <p className="alert" role="alert">{error}</p>}
                                <button type="button" className="btn btn-sun btn-block" onClick={placeOrder} disabled={placing || !addressId || adding || unserved}>
                                    <Icon name="check" size={18} />{placing ? 'Placing order...' : `Place Order · ₹${total}`}
                                </button>
                                {!addressId && <p className="small" style={{ color: 'var(--pale)' }}>Save a delivery address to continue.</p>}
                            </>
                        )}
                    </section>
                </div>
            )}
        </main>
    );
}

export default Cart;
