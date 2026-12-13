import { useState } from 'react';
import { api } from '../api/client';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import Icon from './Icon';

// The admin's list of city warehouses
function Warehouses({ warehouses, cities, onChanged }) {
    const { refreshWarehouses } = useShopLocation();
    const toast = useToast();
    const [city, setCity] = useState('');
    // Only the first warehouse should take over the existing stock, or it would be counted twice
    const [copy, setCopy] = useState(null);
    const copyStock = copy ?? warehouses.length === 0;
    const [busy, setBusy] = useState(false);

    const run = async request => {
        setBusy(true);
        try {
            const data = await request;
            toast(data.message);
            await Promise.all([refreshWarehouses(), onChanged()]);
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    const open = event => {
        event.preventDefault();
        run(api('/api/warehouses', { method: 'POST', body: { city, copyStock } }));
        setCity('');
        setCopy(null);
    };

    const remove = warehouse => {
        if (window.confirm(`Remove the ${warehouse.city} warehouse and all its stock?`)) {
            run(api(`/api/warehouses/${warehouse._id}`, { method: 'DELETE' }));
        }
    };

    return (
        <>
            <div className="title-row"><h1>Warehouses</h1><p className="muted">One per city, each with its own stock.</p></div>
            <form className="panel row" onSubmit={open} style={{ alignItems: 'flex-end' }}>
                <label className="field" style={{ flex: '1 1 220px' }}>City
                    <select className="input" required value={city} onChange={e => setCity(e.target.value)}>
                        <option value="">Choose a city</option>
                        {cities.map(name => <option key={name}>{name}</option>)}
                    </select>
                </label>
                <label className="row small" style={{ minHeight: 44, gap: 8 }}>
                    <input type="checkbox" checked={copyStock} onChange={e => setCopy(e.target.checked)} />
                    Start with a copy of the current stock
                </label>
                <button type="submit" className="btn btn-primary" disabled={busy}><Icon name="plus" size={18} />Open warehouse</button>
            </form>
            {warehouses.length === 0 && <p className="muted">No warehouses yet, so every visitor sees the same stock.</p>}
            <div className="stats">
                {warehouses.map(warehouse => (
                    <article className="panel" key={warehouse._id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="row between">
                            <h2>{warehouse.city}</h2>
                            <button type="button" className="icon-btn danger" aria-label={`Remove ${warehouse.city}`} disabled={busy} onClick={() => remove(warehouse)}><Icon name="trash" size={16} /></button>
                        </div>
                        <p className="small muted">{warehouse.state}</p>
                        <p>{warehouse.products} products</p>
                        <p><span className={`badge ${warehouse.low.length ? 'badge-danger' : 'badge-ok'}`}>{warehouse.low.length} low on stock</span></p>
                    </article>
                ))}
            </div>
        </>
    );
}

export default Warehouses;
