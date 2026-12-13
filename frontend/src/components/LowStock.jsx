import { useState } from 'react';
import Icon from './Icon';
import Select from './Select';

const SORTS = {
    lowest: (a, b) => a.quantity - b.quantity || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name)
};

// rows: one for each pack that is running low, per city when there are warehouses
function LowStock({ rows, onEdit }) {
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('All');
    const [category, setCategory] = useState('All');
    const [level, setLevel] = useState('low');
    const [sort, setSort] = useState('lowest');
    const [all, setAll] = useState(false);

    const options = key => ['All', ...[...new Set(rows.map(row => row[key]).filter(Boolean))].sort()];
    const text = search.trim().toLowerCase();
    const shown = rows
        .filter(row => (city === 'All' || row.city === city) && (category === 'All' || row.category === category)
            && (level === 'low' || row.quantity === 0) && row.name.toLowerCase().includes(text))
        .sort(SORTS[sort]);

    if (!rows.length) return <p className="muted" style={{ marginTop: 8 }}>Everything is well stocked.</p>;
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div className="row" style={{ alignItems: 'flex-end' }}>
                <label className="field" style={{ flex: '3 1 220px' }}>Search products
                    <input type="search" className="input" placeholder="Product name..." value={search} onChange={e => setSearch(e.target.value)} />
                </label>
                {options('city').length > 1 && <Select label="City" value={city} onChange={setCity} options={options('city')} />}
                <Select label="Category" value={category} onChange={setCategory} options={options('category')} />
                <Select label="Stock" value={level} onChange={setLevel} options={[['low', 'All low stock'], ['out', 'Out of stock']]} />
                <Select label="Sort by" value={sort} onChange={setSort} options={[['lowest', 'Lowest stock'], ['name', 'Name']]} />
            </div>
            <p className="small muted" role="status">{shown.length} of {rows.length} low items</p>
            {shown.length === 0 ? <p className="muted">Nothing matches.</p> : (
                <div>
                    {(all ? shown : shown.slice(0, 10)).map(row => (
                        <div className="row between" key={row.key} style={{ padding: '10px 0', borderTop: '1px solid var(--soft)' }}>
                            <span>{row.name}<span className="small muted"> · {[row.category, row.city, row.pack].filter(Boolean).join(' · ')}</span></span>
                            <span className="row">
                                <span className={`badge ${row.quantity === 0 ? 'badge-danger' : 'badge-sun'}`}>{row.quantity === 0 ? 'Out of stock' : `${row.quantity} left`}</span>
                                {row.product && <button type="button" className="btn btn-ghost" onClick={() => onEdit(row.product)}><Icon name="edit" size={16} />Edit</button>}
                            </span>
                        </div>
                    ))}
                </div>
            )}
            {shown.length > 10 && <button type="button" className="btn btn-ghost" style={{ alignSelf: 'center' }} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${shown.length}`}</button>}
        </div>
    );
}

export default LowStock;
