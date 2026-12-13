import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api/client';
import AddressBook from '../components/AddressBook';
import ChangePassword from '../components/ChangePassword';
import Icon from '../components/Icon';
import ProfilePhoto from '../components/ProfilePhoto';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

const FIELDS = [['name', 'Username', 'text', 'user'], ['email', 'Email', 'email', 'mail'], ['phone', 'Phone', 'tel', 'phone']];

// Editable fields, with empty strings for anything not set
const toForm = user => Object.fromEntries(FIELDS.map(([key]) => [key, user?.[key] || '']));

function Details() {
    const { user, setUser } = useAuth();
    const toast = useToast();
    const [form, setForm] = useState(null);
    const [error, setError] = useState('');

    const save = async event => {
        event.preventDefault();
        setError('');
        try {
            const data = await api('/api/auth/profile', { method: 'PUT', body: form });
            setUser(data.user);
            setForm(null);
            toast('Profile saved');
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <section className="panel">
            <div className="row between">
                <h2><Icon name="user" size={22} />Personal Details</h2>
                {!form && <button type="button" className="btn btn-ghost" onClick={() => { setForm(toForm(user)); setError(''); }}><Icon name="edit" size={18} />Edit Profile</button>}
            </div>
            {form ? (
                <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
                    {error && <p className="alert" role="alert">{error}</p>}
                    {FIELDS.map(([key, label, type]) => (
                        <label className="field" key={key}>{label}
                            <input className="input" type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                        </label>
                    ))}
                    <div className="row">
                        <button type="submit" className="btn btn-primary"><Icon name="save" size={18} />Save Changes</button>
                        <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
                    </div>
                </form>
            ) : (
                <dl className="facts">
                    {FIELDS.map(([key, label, , symbol]) => <div key={key}><dt className="row" style={{ gap: 8 }}><Icon name={symbol} size={16} />{label}</dt><dd>{user[key] || 'Not provided'}</dd></div>)}
                </dl>
            )}
        </section>
    );
}

const BADGES = { Placed: 'badge-sun', Delivered: 'badge-ok', Cancelled: 'badge-danger' };

function Orders() {
    const toast = useToast();
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const data = await api('/api/orders');
            setOrders(data.orders);
        } catch (error) {
            setError(error.message);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const cancel = async order => {
        if (!window.confirm(`Cancel your order of ₹${order.total}?`)) return;
        try {
            await api(`/api/orders/${order._id}/cancel`, { method: 'POST' });
            toast('Order cancelled');
        } catch (error) {
            toast(error.message, true);
        }
        load();
    };

    return (
        <section className="panel wide" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2><Icon name="box" size={22} />My Orders</h2>
            {error && <p className="alert" role="alert">{error}</p>}
            {!orders && !error && <div className="spinner" aria-label="Loading" />}
            {orders?.length === 0 && (
                <div className="empty">
                    <span className="empty-icon"><Icon name="box" size={26} /></span>
                    <p className="muted">No orders yet</p>
                    <Link to="/products" className="btn btn-primary">Start Shopping</Link>
                </div>
            )}
            {orders?.map(order => (
                <article className="order" key={order._id}>
                    <div className="row between">
                        <div>
                            <strong>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · Cash on delivery</strong>
                        </div>
                        <div className="row">
                            <span className={`badge ${BADGES[order.status]}`}>{order.status}</span>
                            <span className="mono">₹{order.total}</span>
                        </div>
                    </div>
                    {order.items.map((item, index) => {
                        const key = `${order._id}-${index}`;
                        return (
                            <div key={key} style={{ borderTop: '1px solid var(--soft)', paddingTop: 12 }}>
                                <div className="order-item">
                                    <img src={imageUrl(item.image)} alt="" onError={showPlaceholder} />
                                    <div style={{ flex: '1 1 160px' }}>
                                        {item.available ? <Link to={`/products/${item.product}`} style={{ fontWeight: 600 }}>{item.name}</Link> : <strong>{item.name}</strong>}
                                        <p className="small muted">{item.pack} · {item.quantity} x ₹{item.price}</p>
                                    </div>
                                    {item.available && order.status !== 'Cancelled' && <StarRating productId={item.product} value={item.rating} onSaved={load} />}
                                </div>
                            </div>
                        );
                    })}
                    <div className="row between">
                        <p className="small muted">Deliver to: {order.address} · {order.phone}</p>
                        {order.status === 'Placed' && <button type="button" className="btn btn-danger" onClick={() => cancel(order)}>Cancel order</button>}
                    </div>
                </article>
            ))}
        </section>
    );
}

// The username under the page title, with a pencil to change it in place
function Username() {
    const { user, setUser } = useAuth();
    const toast = useToast();
    const [name, setName] = useState(null);

    const save = async event => {
        event.preventDefault();
        try {
            const data = await api('/api/auth/profile', { method: 'PUT', body: { name } });
            setUser(data.user);
            setName(null);
            toast('Username saved');
        } catch (error) {
            toast(error.message, true);
        }
    };

    if (name === null) {
        return (
            <p className="row muted" style={{ gap: 6 }}>{user.name}
                <button type="button" className="icon-btn" aria-label="Change username" onClick={() => setName(user.name)}><Icon name="edit" size={16} /></button>
            </p>
        );
    }
    return (
        <form className="row" style={{ gap: 8 }} onSubmit={save} onKeyDown={e => e.key === 'Escape' && setName(null)}>
            <input className="input" style={{ width: 220 }} aria-label="Username" required maxLength={60} autoFocus value={name} onChange={e => setName(e.target.value)} />
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-ghost" onClick={() => setName(null)}>Cancel</button>
        </form>
    );
}

function Profile() {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace state={{ from: '/profile' }} />;

    return (
        <main className="wrap page">
            <div className="row">
                <ProfilePhoto />
                <div className="title-row"><h1>My Profile</h1><Username /></div>
            </div>
            <div className="two-col">
                <div className="narrow" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <Details />
                    <AddressBook />
                    <ChangePassword />
                </div>
                <Orders />
            </div>
        </main>
    );
}

export default Profile;
