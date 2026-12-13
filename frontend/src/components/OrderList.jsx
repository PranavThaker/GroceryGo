import { useState } from 'react';
import { PERIODS, citiesOf, cityOf, date, periodStart } from '../utils/sales';
import Select from './Select';

const BADGES = { Placed: 'badge-sun', Delivered: 'badge-ok', Cancelled: 'badge-danger' };

// Orders with search and filters. With onStatus, the status can be changed.
function OrderList({ orders, onStatus }) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [city, setCity] = useState('All');
    const [period, setPeriod] = useState('all');
    const [limit, setLimit] = useState(10);

    const text = search.trim().toLowerCase().replace(/^#/, '');
    const from = periodStart(period);
    const shown = orders.filter(order =>
        (status === 'All' || order.status === status)
        && (city === 'All' || cityOf(order) === city)
        && (!from || new Date(order.createdAt) >= from)
        && (!text || [order._id.slice(-6), order.user?.name, order.user?.email, order.phone, order.address, ...order.items.map(i => i.name)]
            .join(' ').toLowerCase().includes(text)));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div className="row" style={{ alignItems: 'flex-end' }}>
                <label className="field" style={{ flex: '3 1 220px' }}>Search orders
                    <input type="search" className="input" placeholder="Order ID, customer, product, address..." value={search} onChange={e => setSearch(e.target.value)} />
                </label>
                <Select label="Status" value={status} onChange={setStatus} options={['All', 'Placed', 'Delivered', 'Cancelled']} />
                <Select label="City" value={city} onChange={setCity} options={['All', ...citiesOf(orders)]} />
                <Select label="Period" value={period} onChange={setPeriod} options={PERIODS} />
            </div>
            <p className="small muted" role="status">Showing {Math.min(limit, shown.length)} of {shown.length} {shown.length === 1 ? 'order' : 'orders'}</p>
            {shown.length === 0 ? <p className="muted">No orders match.</p> : (
                <div className="table-scroll">
                    <table>
                        <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                        <tbody>
                            {shown.slice(0, limit).map(order => (
                                <tr key={order._id}>
                                    <td className="mono">#{order._id.slice(-6)}</td>
                                    <td>{order.user?.name || 'Deleted user'}<div className="small muted">{order.phone} · {order.address}</div></td>
                                    <td>{order.items.map((item, index) => <div key={index}>{item.quantity} x {item.name} ({item.pack})</div>)}</td>
                                    <td className="mono">₹{order.total}</td>
                                    <td>
                                        {onStatus && order.status !== 'Cancelled' ? (
                                            <select className="input" style={{ width: 130 }} aria-label={`Status of order ${order._id.slice(-6)}`} value={order.status} onChange={e => onStatus(order, e.target.value)}>
                                                <option>Placed</option>
                                                <option>Delivered</option>
                                            </select>
                                        ) : <span className={`badge ${BADGES[order.status]}`}>{order.status}</span>}
                                    </td>
                                    <td>{date(order.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {shown.length > limit && <button type="button" className="btn btn-ghost" style={{ alignSelf: 'center' }} onClick={() => setLimit(limit + 20)}>Show more</button>}
        </div>
    );
}

export default OrderList;
