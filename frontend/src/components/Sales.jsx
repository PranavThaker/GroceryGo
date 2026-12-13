import { useState } from 'react';
import { PRODUCT_CATEGORIES } from '../constants/categories';
import { query, useApi, useSettled } from '../hooks/useApi';
import { PERIODS, addDays, date, money, periodStart, startOfDay } from '../utils/sales';
import Select from './Select';

const REMOVED = 'Removed product';
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);

// One column per day, week or month, depending on how long the range is
const timeline = (days, from, to) => {
    const length = Math.round((to - from) / 864e5);
    const size = length <= 45 ? 'day' : length <= 180 ? 'week' : 'month';
    const figures = days.map(day => ({ ...day, when: new Date(`${day.key}T00:00`) }));
    const columns = [];
    let start = size === 'month' ? new Date(from.getFullYear(), from.getMonth(), 1) : from;
    while (start < to) {
        const end = size === 'month' ? new Date(start.getFullYear(), start.getMonth() + 1, 1) : addDays(start, size === 'week' ? 7 : 1);
        const inside = figures.filter(day => day.when >= start && day.when < end);
        const label = start.toLocaleDateString('en-IN', size === 'month' ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });
        columns.push({ label: size === 'week' ? `Week of ${label}` : label, amount: sum(inside, day => day.amount), orders: sum(inside, day => day.orders) });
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

// more: called for further rows when the server holds them
function Table({ title, head, rows, limit = 10, total = rows.length, more }) {
    const [all, setAll] = useState(false);
    return (
        <section className="panel">
            <h2>{title}</h2>
            {rows.length === 0 ? <p className="muted" style={{ marginTop: 8 }}>No sales.</p> : (
                <div className="table-scroll">
                    <table>
                        <thead><tr>{head.map(name => <th key={name}>{name}</th>)}</tr></thead>
                        <tbody>
                            {(all || more ? rows : rows.slice(0, limit)).map(([key, ...cells]) => (
                                <tr key={key}>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {!more && rows.length > limit && <button type="button" className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}
            {more && total > rows.length && rows.length < 1000 && <button type="button" className="btn btn-ghost" style={{ marginTop: 12 }} onClick={more}>Show more ({rows.length} of {total})</button>}
        </section>
    );
}

const START = { period: '30', from: '', to: '', status: 'counted', city: 'All', category: 'All', search: '' };

function Sales({ cities }) {
    const [filters, setFilters] = useState(START);
    const [shownLines, setShownLines] = useState(10);
    const set = key => value => setFilters(current => ({ ...current, [key]: value }));
    const search = useSettled(filters.search.trim());

    // The chosen range, ending before "to". All time has no start.
    const tomorrow = addDays(startOfDay(new Date()), 1);
    const custom = filters.period === 'custom';
    // A date typed into the box is read as local midnight
    const typed = value => value ? startOfDay(`${value}T00:00`) : null;
    const start = custom ? typed(filters.from) : periodStart(filters.period);
    const to = custom && filters.to ? addDays(typed(filters.to), 1) : tomorrow;
    const backwards = start && start >= to;

    const { data, error, loading } = useApi(backwards ? null : `/api/admin/sales?${query({
        from: start?.toISOString(), to: to.toISOString(),
        status: filters.status !== 'counted' && filters.status, city: filters.city !== 'All' && filters.city,
        category: filters.category !== 'All' && filters.category, search,
        // Not for all time or chosen dates
        compare: !custom && filters.period !== 'all' && '1',
        lines: shownLines, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    })}`);

    // All time starts at the first order
    const from = start || (data?.first ? startOfDay(data.first) : addDays(tomorrow, -1));
    const { revenue = 0, orders = 0, units = 0, customers = 0 } = data?.totals || {};
    const before = data?.previous;
    const change = (now, then) => {
        if (!before) return null;
        if (!then) return 'Nothing in the period before';
        const percent = Math.round((now - then) / then * 100);
        return `${percent >= 0 ? '▲' : '▼'} ${Math.abs(percent)}% vs period before`;
    };

    const tiles = [
        ['Sales', money(revenue), change(revenue, before?.revenue)],
        ['Orders', orders, change(orders, before?.orders)],
        ['Units sold', units, change(units, before?.units)],
        ['Average order', money(orders ? revenue / orders : 0), change(orders ? revenue / orders : 0, before?.orders ? before.revenue / before.orders : 0)],
        ['Customers', customers, null]
    ];

    const series = data && !backwards && from < to ? timeline(data.days, from, to) : null;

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
                <Select label="City" value={filters.city} onChange={set('city')} options={['All', ...cities]} />
                <Select label="Category" value={filters.category} onChange={set('category')} options={['All', ...PRODUCT_CATEGORIES, REMOVED]} />
                <label className="field" style={{ flex: '2 1 200px' }}>Product
                    <input type="search" className="input" placeholder="Product name..." value={filters.search} onChange={e => set('search')(e.target.value)} />
                </label>
                <button type="button" className="btn btn-ghost" onClick={() => setFilters(START)}>Reset</button>
            </section>

            {error && <p className="alert" role="alert">{error}</p>}
            {backwards && <p className="alert" role="alert">The start date is after the end date.</p>}
            {!data && !error && !backwards && <div className="spinner" aria-label="Loading" />}

            {data && !backwards && (
                <div aria-busy={loading} style={{ display: 'flex', flexDirection: 'column', gap: 24, opacity: loading ? .6 : 1 }}>
                    <div className="stats">
                        {tiles.map(([label, value, note]) => (
                            <div className="panel" key={label}><p className="small muted">{label}</p><p className="price">{value}</p>{note && <p className="small muted">{note}</p>}</div>
                        ))}
                    </div>

                    <section className="panel">
                        <h2>Sales by {series?.size || 'day'}</h2>
                        {series && <Columns columns={series.columns} />}
                    </section>

                    <div className="chart-pair">
                        <Bars title="By category" rows={data.categories} />
                        <Bars title="By city" rows={data.cities} />
                    </div>

                    <Table title="Top products" head={['Product', 'Units', 'Orders', 'Sales']}
                        rows={data.products.map(row => [row.key, row.key, row.units, row.orders, money(row.amount)])} />
                    <Table title="Top customers" head={['Customer', 'Units', 'Orders', 'Spent']}
                        rows={data.customers.map(row => [row.key, row.key, row.units, row.orders, money(row.amount)])} />
                    <Table title="Sales details" head={['Date', 'Order', 'Customer', 'City', 'Product', 'Pack', 'Qty', 'Amount', 'Status']}
                        total={data.lineCount} more={() => setShownLines(shownLines + 50)}
                        rows={data.lines.map(line => [line.id, date(line.date), <span className="mono">#{line.order}</span>, line.customer, line.city, line.product, line.pack, line.quantity, money(line.amount), line.status])} />
                </div>
            )}
        </>
    );
}

export default Sales;
