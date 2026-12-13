import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Icon from '../components/Icon';
import LowStock from '../components/LowStock';
import OrderList from '../components/OrderList';
import ProductEditor from '../components/ProductEditor';
import Sales from '../components/Sales';
import Warehouses from '../components/Warehouses';
import { LOW_STOCK } from '../constants/categories';
import { useToast } from '../context/ToastContext';
import { date } from '../utils/sales';

const TABS = [['dashboard', 'Dashboard', 'grid'], ['sales', 'Sales', 'chart'], ['users', 'Users', 'users'], ['orders', 'Orders', 'receipt'], ['warehouses', 'Warehouses', 'truck']];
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

    const { products = [], users = [], orders = [], warehouses = [], cities = [] } = data || {};
    // One row for each pack that is running low. With warehouses, city by city.
    const productOf = id => products.find(p => p._id === id);
    const low = warehouses.length
        ? warehouses.flatMap(w => w.low.map(row => ({
            key: `${w._id}-${row.productId}-${row.pack}`, name: row.name, pack: row.pack, quantity: row.quantity,
            city: w.city, category: productOf(row.productId)?.category, product: productOf(row.productId)
        })))
        : products.flatMap(p => p.packs.filter(pack => pack.stock < LOW_STOCK).map(pack => ({
            key: `${p._id}-${pack.label}`, name: p.name, pack: pack.label, quantity: pack.stock, city: '', category: p.category, product: p
        })));
    const stats = [
        ['Total Revenue', 'chart', `₹${orders.reduce((sum, order) => sum + (order.status === 'Cancelled' ? 0 : order.total), 0)}`],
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
                <Link to="/products"><Icon name="box" size={18} />Products</Link>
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
                        <section className="panel"><h2><Icon name="receipt" size={22} />Recent Orders</h2><OrderList orders={orders} /></section>
                        <section className="panel">
                            <h2><Icon name="alert" size={22} />Low Stock</h2>
                            <LowStock rows={low} onEdit={setEditing} />
                        </section>
                    </>
                )}

                {data && tab === 'sales' && <Sales orders={orders} products={products} />}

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
                        <div className="panel"><OrderList orders={orders} onStatus={setStatus} /></div>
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
