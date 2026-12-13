import { useState } from 'react';
import { api } from '../api/client';
import { query, useApi, useSettled } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { PERIODS, date, periodStart } from '../utils/sales';
import Select from './Select';

const BADGES = { Placed: 'badge-sun', Delivered: 'badge-ok', Cancelled: 'badge-danger' };

// Orders with search and filters, fetched a page at a time. With editable, the status can be changed.
function OrderList({ cities, editable, onChanged }) {
    const toast = useToast();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [city, setCity] = useState('All');
    const [period, setPeriod] = useState('all');
    const [limit, setLimit] = useState(10);

    const settled = useSettled(search.trim());
    const { data, error, reload } = useApi(`/api/admin/orders?${query({
        search: settled, status: status !== 'All' && status, city: city !== 'All' && city,
        from: periodStart(period)?.toISOString(), limit
    })}`);
    const shown = data?.orders || [];
    const total = data?.total || 0;

    const changeStatus = async (order, next) => {
        try {
            await api(`/api/admin/orders/${order._id}`, { method: 'PATCH', body: { status: next } });
            toast('Order updated');
        } catch (error) {
            toast(error.message, true);
        }
        reload();
        onChanged?.();
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div className="row" style={{ alignItems: 'flex-end' }}>
                <label className="field" style={{ flex: '3 1 220px' }}>Search orders
                    <input type="search" className="input" placeholder="Order ID, customer, product, address..." value={search} onChange={e => setSearch(e.target.value)} />
                </label>
                <Select label="Status" value={status} onChange={setStatus} options={['All', 'Placed', 'Delivered', 'Cancelled']} />
                <Select label="City" value={city} onChange={setCity} options={['All', ...cities]} />
                <Select label="Period" value={period} onChange={setPeriod} options={PERIODS} />
            </div>
            {error && <p className="alert" role="alert">{error}</p>}
            {data && <p className="small muted" role="status">Showing {shown.length} of {total} {total === 1 ? 'order' : 'orders'}</p>}
            {!data ? !error && <div className="spinner" aria-label="Loading" /> : shown.length === 0 ? <p className="muted">No orders match.</p> : (
                <div className="table-scroll">
                    <table>
                        <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                        <tbody>
                            {shown.map(order => (
                                <tr key={order._id}>
                                    <td className="mono">#{order._id.slice(-6)}</td>
                                    <td>{order.user?.name || 'Deleted user'}<div className="small muted">{order.phone} · {order.address}</div></td>
                                    <td>{order.items.map((item, index) => <div key={index}>{item.quantity} x {item.name} ({item.pack})</div>)}</td>
                                    <td className="mono">₹{order.total}</td>
                                    <td>
                                        {editable && order.status !== 'Cancelled' ? (
                                            <select className="input" style={{ width: 130 }} aria-label={`Status of order ${order._id.slice(-6)}`} value={order.status} onChange={e => changeStatus(order, e.target.value)}>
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
            {total > shown.length && limit < 1000 && <button type="button" className="btn btn-ghost" style={{ alignSelf: 'center' }} onClick={() => setLimit(limit + 20)}>Show more</button>}
        </div>
    );
}

export default OrderList;
