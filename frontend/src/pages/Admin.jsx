import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Icon from '../components/Icon';
import ProductEditor from '../components/ProductEditor';
import Warehouses from '../components/Warehouses';
import { LOW_STOCK } from '../constants/categories';
import { useToast } from '../context/ToastContext';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

const TABS = [['dashboard', 'Dashboard', 'chart'], ['products', 'Products', 'box'], ['users', 'Users', 'users'], ['orders', 'Orders', 'receipt'], ['warehouses', 'Warehouses', 'truck']];
const date = value => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function OrdersTable({ orders, onStatus }) {
    if (!orders.length) return <p className="muted">No orders yet.</p>;
    return (
        <div className="table-scroll">
            <table>
                <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order._id}>
                            <td className="mono">#{order._id.slice(-6)}</td>
                            <td>{order.user?.name || 'Deleted user'}<div className="small muted">{order.phone} · {order.address}</div></td>
                            <td>{order.items.map((item, index) => <div key={index}>{item.quantity} x {item.name} ({item.pack})</div>)}</td>
                            <td className="mono">₹{order.total}</td>
                            <td>
                                {onStatus ? (
                                    <select className="input" style={{ width: 130 }} aria-label={`Status of order ${order._id.slice(-6)}`} value={order.status} onChange={e => onStatus(order, e.target.value)}>
                                        <option>Placed</option>
                                        <option>Delivered</option>
                                    </select>
                                ) : <span className={`badge ${order.status === 'Delivered' ? 'badge-ok' : 'badge-sun'}`}>{order.status}</span>}
                            </td>
                            <td>{date(order.createdAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// Kept between visits, so coming back does not start from a blank page
let lastData = null;

function Admin() {
    const toast = useToast();
    const [tab, setTab] = useState('dashboard');
    const [data, setData] = useState(lastData);
    const [error, setError] = useState('');
    // null: editor closed; {}: new product; otherwise the product being edited
    const [editing, setEditing] = useState(null);

    const load = useCallback(async () => {
        try {
            const [products, users, orders, stores] = await Promise.all([api('/api/products'), api('/api/admin/users'), api('/api/admin/orders'), api('/api/warehouses/summary')]);
            lastData = { products, users: users.users, orders: orders.orders, warehouses: stores.warehouses, cities: stores.cities };
            setData(lastData);
        } catch (error) {
            setError(error.message);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const change = async (action, message) => {
        try {
            await action;
            toast(message);
            await load();
        } catch (error) {
            toast(error.message, true);
        }
    };
    const setStatus = (order, status) => change(api(`/api/admin/orders/${order._id}`, { method: 'PATCH', body: { status } }), 'Order updated');
    const remove = product => {
        if (window.confirm(`Delete ${product.name}?`)) change(api(`/api/products/${product._id}`, { method: 'DELETE' }), 'Product deleted');
    };

    const { products = [], users = [], orders = [], warehouses = [], cities = [] } = data || {};
    // With warehouses, stock runs low city by city
    const low = warehouses.length
        ? warehouses.flatMap(w => w.low.map(row => ({
            key: `${w._id}-${row.productId}-${row.pack}`, name: row.name, text: `${w.city} · ${row.pack}: ${row.quantity}`,
            product: products.find(p => p._id === row.productId)
        })))
        : products.filter(p => p.packs.some(pack => pack.stock < LOW_STOCK)).map(p => ({
            key: p._id, name: p.name, product: p,
            text: p.packs.filter(pack => pack.stock < LOW_STOCK).map(pack => `${pack.label}: ${pack.stock}`).join(', ')
        }));
    const stats = [
        ['Total Revenue', 'chart', `₹${orders.reduce((sum, order) => sum + order.total, 0)}`],
        ['Total Orders', 'receipt', orders.length],
        ['Total Users', 'users', users.length],
        ['Total Products', 'box', products.length]
    ];

    return (
        <div className="admin">
            <nav className="admin-side" aria-label="Admin">
                {TABS.map(([key, label, symbol]) => (
                    <button type="button" key={key} className={tab === key ? 'on' : ''} aria-current={tab === key} onClick={() => setTab(key)}><Icon name={symbol} size={18} />{label}</button>
                ))}
                <Link to="/admin/products"><Icon name="eye" size={18} />Edit products in store view</Link>
            </nav>

            <main className="admin-main">
                {error && <p className="alert" role="alert">{error}</p>}
                {!data && !error && <div className="spinner" aria-label="Loading" />}

                {data && tab === 'dashboard' && (
                    <>
                        <div className="title-row"><h1>Dashboard Overview</h1></div>
                        <div className="stats">
                            {stats.map(([label, symbol, value]) => (
                                <div className="panel tilt" key={label}><span className="round"><Icon name={symbol} /></span><p className="price" style={{ marginTop: 12 }}>{value}</p><p className="small muted">{label}</p></div>
                            ))}
                        </div>
                        <section className="panel"><h2><Icon name="receipt" size={22} />Recent Orders</h2><OrdersTable orders={orders.slice(0, 5)} /></section>
                        <section className="panel">
                            <h2><Icon name="alert" size={22} />Low Stock</h2>
                            {low.length === 0 && <p className="muted" style={{ marginTop: 8 }}>Everything is well stocked.</p>}
                            {low.map(item => (
                                <div className="row between" key={item.key} style={{ padding: '10px 0', borderTop: '1px solid var(--soft)' }}>
                                    <span>{item.name}</span>
                                    <span className="row">
                                        <span className="badge badge-danger">{item.text}</span>
                                        {item.product && <button type="button" className="btn btn-ghost" onClick={() => setEditing(item.product)}><Icon name="edit" size={16} />Edit</button>}
                                    </span>
                                </div>
                            ))}
                        </section>
                    </>
                )}

                {data && tab === 'products' && (
                    <>
                        <div className="row between">
                            <div className="title-row"><h1>Products</h1></div>
                            <button type="button" className="btn btn-primary" onClick={() => setEditing({})}><Icon name="plus" size={18} />Add product</button>
                        </div>
                        <div className="panel table-scroll">
                            <table>
                                <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {products.map(product => (
                                        <tr key={product._id}>
                                            <td><img src={imageUrl(product.images[0])} alt="" width="48" height="48" style={{ objectFit: 'contain' }} onError={showPlaceholder} /></td>
                                            <td>{product.name}</td>
                                            <td>{product.category}</td>
                                            <td className="mono">₹{product.packs[0].price}</td>
                                            <td>{product.packs.map(p => p.stock).join(' / ')}</td>
                                            <td>
                                                <div className="row" style={{ flexWrap: 'nowrap' }}>
                                                    <button type="button" className="btn btn-ghost" onClick={() => setEditing(product)}><Icon name="edit" size={16} />Edit</button>
                                                    <button type="button" className="btn btn-danger" onClick={() => remove(product)}><Icon name="trash" size={16} />Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {data && tab === 'warehouses' && <Warehouses warehouses={warehouses} cities={cities} onChanged={load} />}

                {data && tab === 'users' && (
                    <>
                        <div className="title-row"><h1>Users</h1><p className="muted">{users.length} accounts</p></div>
                        <div className="panel table-scroll">
                            <table>
                                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user._id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td><span className={`badge ${user.isAdmin ? 'badge-sun' : ''}`}>{user.isAdmin ? 'Admin' : 'Customer'}</span></td>
                                            <td>{user.createdAt ? date(user.createdAt) : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {data && tab === 'orders' && (
                    <>
                        <div className="title-row"><h1>Orders</h1></div>
                        <div className="panel"><OrdersTable orders={orders} onStatus={setStatus} /></div>
                    </>
                )}
            </main>

            {editing && (
                <ProductEditor product={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />
            )}
        </div>
    );
}

export default Admin;
