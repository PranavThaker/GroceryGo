import { useState } from 'react';
import { PRODUCT_CATEGORIES } from '../constants/categories';
import { PERIODS, addDays, citiesOf, cityOf, date, money, periodStart, startOfDay } from '../utils/sales';
import Select from './Select';

const REMOVED = 'Removed product';
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);

// The orders in one date range, each cut down to the lines that match the filters
const select = (orders, { status, city, category, search }, categories, from, to) => {
    const text = search.trim().toLowerCase();
    return orders.flatMap(order => {
        const when = new Date(order.createdAt);
        if ((from && when < from) || (to && when >= to)) return [];
        if (status === 'counted' ? order.status === 'Cancelled' : order.status !== status) return [];
        if (city !== 'All' && cityOf(order) !== city) return [];
        const lines = order.items
            .map(item => ({ ...item, amount: item.price * item.quantity, category: categories.get(item.product) || REMOVED }))
            .filter(item => (category === 'All' || item.category === category) && item.name.toLowerCase().includes(text));
        return lines.length ? [{ ...order, when, lines, amount: sum(lines, line => line.amount) }] : [];
    });
};

// Adds up lines under the key each one belongs to, biggest first
const group = (orders, keyOf) => {
    const groups = new Map();
    for (const order of orders) {
        for (const line of order.lines) {
            const key = keyOf(line, order);
            const found = groups.get(key) || { key, amount: 0, units: 0, orders: new Set() };
            found.amount += line.amount;
            found.units += line.quantity;
            found.orders.add(order._id);
            groups.set(key, found);
        }
    }
    return [...groups.values()].sort((a, b) => b.amount - a.amount);
};

// One column per day, week or month, depending on how long the range is
const timeline = (orders, from, to) => {
    const days = Math.round((to - from) / 864e5);
    const size = days <= 45 ? 'day' : days <= 180 ? 'week' : 'month';
    const columns = [];
    let start = size === 'month' ? new Date(from.getFullYear(), from.getMonth(), 1) : from;
    while (start < to) {
        const end = size === 'month' ? new Date(start.getFullYear(), start.getMonth() + 1, 1) : addDays(start, size === 'week' ? 7 : 1);
        const inside = orders.filter(order => order.when >= start && order.when < end);
        const label = start.toLocaleDateString('en-IN', size === 'month' ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });
        columns.push({ label: size === 'week' ? `Week of ${label}` : label, amount: sum(inside, o => o.amount), orders: inside.length });
        start = end;
    }
    return { size, columns };
};

function Columns({ columns }) {
    const [active, setActive] = useState(null);
    const top = Math.max(1, ...columns.map(c => c.amount));
    const point = columns[active];

    return (
        <div className="chart">
            <p className="small muted" role="status">{point ? `${point.label}: ${money(point.amount)} from ${point.orders} ${point.orders === 1 ? 'order' : 'orders'}` : `Highest: ${money(top)}. Point at a bar for its figures.`}</p>
            <div className="chart-plot" onMouseLeave={() => setActive(null)}>
                {columns.map((column, index) => (
                    <button type="button" key={column.label} className={`chart-column${index === active ? ' on' : ''}`}
                        aria-label={`${column.label}: ${money(column.amount)}`}
                        onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)}>
                        {column.amount > 0 && <span style={{ height: `${Math.max(2, column.amount / top * 100)}%` }} />}
                    </button>
                ))}
            </div>
            <div className="row between small muted">
                <span>{columns[0].label}</span>
                {columns.length > 1 && <span>{columns[columns.length - 1].label}</span>}
            </div>
        </div>
    );
}

// Horizontal bars with the figures written beside them
function Bars({ title, rows }) {
    const top = Math.max(1, ...rows.map(row => row.amount));
    const total = sum(rows, row => row.amount);
    return (
        <section className="panel">
            <h2>{title}</h2>
            {rows.length === 0 && <p className="muted" style={{ marginTop: 8 }}>No sales.</p>}
            {rows.map(row => (
                <div key={row.key} style={{ marginTop: 14 }}>
                    <p className="row between small"><strong>{row.key}</strong><span>{money(row.amount)} · {Math.round(row.amount / (total || 1) * 100)}% · {row.units} units</span></p>
                    <div className="chart-bar"><span style={{ width: `${row.amount / top * 100}%` }} /></div>
                </div>
            ))}
        </section>
    );
}

function Table({ title, head, rows, limit = 10 }) {
    const [all, setAll] = useState(false);
    return (
        <section className="panel">
            <h2>{title}</h2>
            {rows.length === 0 ? <p className="muted" style={{ marginTop: 8 }}>No sales.</p> : (
                <div className="table-scroll">
                    <table>
                        <thead><tr>{head.map(name => <th key={name}>{name}</th>)}</tr></thead>
                        <tbody>
                            {(all ? rows : rows.slice(0, limit)).map(([key, ...cells]) => (
                                <tr key={key}>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {rows.length > limit && <button type="button" className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}
        </section>
    );
}

const START = { period: '30', from: '', to: '', status: 'counted', city: 'All', category: 'All', search: '' };

function Sales({ orders, products }) {
    const [filters, setFilters] = useState(START);
    const set = key => value => setFilters(current => ({ ...current, [key]: value }));
    const categories = new Map(products.map(p => [p._id, p.category]));

    // The chosen range, ending before "to". All time starts at the first order.
    const tomorrow = addDays(startOfDay(new Date()), 1);
    const custom = filters.period === 'custom';
    const oldest = orders.length ? startOfDay(Math.min(...orders.map(o => new Date(o.createdAt)))) : addDays(tomorrow, -1);
    // A date typed into the box is read as local midnight
    const typed = value => value ? startOfDay(`${value}T00:00`) : null;
    const from = custom ? typed(filters.from) || oldest : periodStart(filters.period) || oldest;
    const to = custom && filters.to ? addDays(typed(filters.to), 1) : tomorrow;

    const found = select(orders, filters, categories, from, to);
    const revenue = sum(found, o => o.amount);
    const units = sum(found, o => sum(o.lines, line => line.quantity));

    // The same number of days just before, for the change. Not for all time or chosen dates.
    const before = !custom && filters.period !== 'all'
        ? select(orders, filters, categories, addDays(from, -Number(filters.period)), from)
        : null;
    const change = (now, then) => {
        if (!before) return null;
        if (!then) return 'Nothing in the period before';
        const percent = Math.round((now - then) / then * 100);
        return `${percent >= 0 ? '▲' : '▼'} ${Math.abs(percent)}% vs period before`;
    };
    const then = before ? sum(before, o => o.amount) : 0;

    const tiles = [
        ['Sales', money(revenue), change(revenue, then)],
        ['Orders', found.length, change(found.length, before?.length)],
        ['Units sold', units, change(units, before && sum(before, o => sum(o.lines, line => line.quantity)))],
        ['Average order', money(found.length ? revenue / found.length : 0), change(found.length ? revenue / found.length : 0, before?.length ? then / before.length : 0)],
        ['Customers', new Set(found.map(o => o.user?._id).filter(Boolean)).size, null]
    ];

    const series = from < to ? timeline(found, from, to) : null;
    const top = group(found, line => line.name);
    const customers = group(found, (line, order) => order.user?.email || 'Deleted user');
    const lines = [...found].sort((a, b) => b.when - a.when)
        .flatMap(order => order.lines.map((line, index) => [
            `${order._id}-${index}`, date(order.when), <span className="mono">#{order._id.slice(-6)}</span>, order.user?.name || 'Deleted user',
            cityOf(order), line.name, line.pack, line.quantity, money(line.amount), order.status
        ]));

    return (
        <>
            <div className="title-row"><h1>Sales</h1><p className="muted">{date(from)} to {date(addDays(to, -1))}</p></div>

            <section className="soft-panel row" aria-label="Sales filters" style={{ alignItems: 'flex-end' }}>
                <Select label="Period" value={filters.period} onChange={set('period')} options={[...PERIODS, ['custom', 'Choose dates']]} />
                {custom && ['from', 'to'].map(key => (
                    <label className="field" key={key} style={{ flex: '1 1 150px' }}>{key === 'from' ? 'From' : 'To'}
                        <input type="date" className="input" value={filters[key]} onChange={e => set(key)(e.target.value)} />
                    </label>
                ))}
                <Select label="Orders" value={filters.status} onChange={set('status')} options={[['counted', 'All except cancelled'], 'Placed', 'Delivered', 'Cancelled']} />
                <Select label="City" value={filters.city} onChange={set('city')} options={['All', ...citiesOf(orders)]} />
                <Select label="Category" value={filters.category} onChange={set('category')} options={['All', ...PRODUCT_CATEGORIES, REMOVED]} />
                <label className="field" style={{ flex: '2 1 200px' }}>Product
                    <input type="search" className="input" placeholder="Product name..." value={filters.search} onChange={e => set('search')(e.target.value)} />
                </label>
                <button type="button" className="btn btn-ghost" onClick={() => setFilters(START)}>Reset</button>
            </section>

            <div className="stats">
                {tiles.map(([label, value, note]) => (
                    <div className="panel" key={label}><p className="small muted">{label}</p><p className="price">{value}</p>{note && <p className="small muted">{note}</p>}</div>
                ))}
            </div>

            <section className="panel">
                <h2>Sales by {series?.size || 'day'}</h2>
                {series ? <Columns columns={series.columns} /> : <p className="muted" style={{ marginTop: 8 }}>The start date is after the end date.</p>}
            </section>

            <div className="chart-pair">
                <Bars title="By category" rows={group(found, line => line.category)} />
                <Bars title="By city" rows={group(found, (line, order) => cityOf(order))} />
            </div>

            <Table title="Top products" head={['Product', 'Units', 'Orders', 'Sales']}
                rows={top.map(row => [row.key, row.key, row.units, row.orders.size, money(row.amount)])} />
            <Table title="Top customers" head={['Customer', 'Units', 'Orders', 'Spent']}
                rows={customers.map(row => [row.key, row.key, row.units, row.orders.size, money(row.amount)])} />
            <Table title="Sales details" head={['Date', 'Order', 'Customer', 'City', 'Product', 'Pack', 'Qty', 'Amount', 'Status']} rows={lines} />
        </>
    );
}

export default Sales;
