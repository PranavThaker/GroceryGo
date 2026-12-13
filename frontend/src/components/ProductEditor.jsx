import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { PRODUCT_CATEGORIES } from '../constants/categories';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';
import Icon from './Icon';

const MAX_PHOTOS = 3;
const MAX_PACKS = 6;

const toForm = product => ({
    name: product.name || '',
    category: product.category || PRODUCT_CATEGORIES[0],
    description: product.description || '',
    images: product.images || [],
    packs: (product.packs || [{ label: '', price: '', stock: '' }]).map(p => ({ label: p.label, price: String(p.price), stock: String(p.stock), city: {} }))
});

const whole = value => Number.isInteger(Number(value)) && Number(value) >= 0;

const problemWith = (form, byCity) => {
    if (!form.name.trim()) return 'Enter a product name';
    if (form.packs.some(p => !p.label.trim())) return 'Every pack needs a size, such as 500 g';
    if (form.packs.some(p => !(Number(p.price) > 0))) return 'Every pack needs a price above 0';
    const stocks = form.packs.flatMap(p => byCity ? Object.values(p.city).filter(v => v !== '') : [p.stock === '' ? NaN : p.stock]);
    if (!stocks.every(whole)) return 'Stock must be a whole number, 0 or more';
    return '';
};

// Drawer that adds a product, or edits the one given
function ProductEditor({ product, onClose, onSaved }) {
    const toast = useToast();
    const [form, setForm] = useState(() => toForm(product));
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const isNew = !product._id;
    const { warehouses, enabled } = useShopLocation();
    // Set once a new product exists, so saving again does not create a second one
    const savedId = useRef(product._id);
    // Saving before the city stock has arrived would wipe it
    const [stockReady, setStockReady] = useState(isNew || !enabled);

    useEffect(() => {
        if (isNew || !enabled) return;
        api(`/api/products/${product._id}/stock`).then(({ stock }) => {
            setForm(current => ({
                ...current,
                packs: current.packs.map(p => ({ ...p, city: Object.fromEntries(stock.filter(row => row.pack === p.label).map(row => [row.warehouse, String(row.quantity)])) }))
            }));
            setStockReady(true);
        }).catch(error => setError(error.message));
    }, [product._id, isNew, enabled]);

    useEffect(() => {
        const close = event => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', close);
        return () => window.removeEventListener('keydown', close);
    }, [onClose]);

    const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
    const setPack = (index, key, value) => set('packs', form.packs.map((p, i) => i === index ? { ...p, [key]: value } : p));

    // A city does not sell the product when its boxes are blank for every pack
    const notSold = id => form.packs.every(p => (p.city[id] ?? '') === '');
    // Turning selling back on starts each pack at 0, ready for the real figure
    const setNotSold = (id, off) => set('packs', form.packs.map(p => ({ ...p, city: { ...p.city, [id]: off ? '' : p.city[id] || '0' } })));

    const addPhoto = async event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setBusy(true);
        setError('');
        try {
            const data = await api('/api/products/images', { method: 'POST', file });
            setForm(current => ({ ...current, images: [...current.images, data.path] }));
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    };

    const save = async event => {
        event.preventDefault();
        const problem = problemWith(form, enabled);
        setError(problem);
        if (problem) return;

        // With warehouses, the product's own figure is the total of the cities
        const packs = form.packs.map(p => ({
            label: p.label.trim(),
            price: Number(p.price),
            stock: enabled ? Object.values(p.city).reduce((sum, value) => sum + Number(value), 0) : Number(p.stock)
        }));
        const body = { ...form, name: form.name.trim(), packs };
        setBusy(true);
        try {
            const id = savedId.current;
            const data = await api(id ? `/api/products/${id}` : '/api/products', { method: id ? 'PUT' : 'POST', body });
            savedId.current = data.product._id;
            if (enabled) {
                // A blank box means the city does not sell that pack
                const stock = form.packs.flatMap(p => warehouses
                    .filter(w => (p.city[w._id] ?? '') !== '')
                    .map(w => ({ warehouse: w._id, pack: p.label.trim(), quantity: Number(p.city[w._id]) })));
                await api(`/api/products/${savedId.current}/stock`, { method: 'PUT', body: { stock } });
            }
            toast(data.message);
            onSaved();
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    };

    return (
        <div className="drawer-back">
            <form className="drawer" role="dialog" aria-modal="true" aria-labelledby="editor-title" onSubmit={save} noValidate>
                <header>
                    <h2 id="editor-title" className="head">{isNew ? 'Add product' : 'Edit product'}</h2>
                    <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
                </header>
                <div className="body">
                    <div>
                        <p className="field">Photos (up to {MAX_PHOTOS}, the first one is the main photo)</p>
                        <div className="row" style={{ marginTop: 8 }}>
                            {form.images.map((image, index) => (
                                <div className="photo-slot" key={image + index}>
                                    <img src={imageUrl(image)} alt={`Photo ${index + 1}`} onError={showPlaceholder} />
                                    <button type="button" className="icon-btn danger" aria-label={`Remove photo ${index + 1}`} onClick={() => set('images', form.images.filter((_, i) => i !== index))}><Icon name="close" size={14} /></button>
                                </div>
                            ))}
                            {form.images.length < MAX_PHOTOS && (
                                <label className="photo-add">
                                    {busy ? 'Please wait' : '+ Add photo'}
                                    <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={addPhoto} disabled={busy} />
                                </label>
                            )}
                        </div>
                        <p className="small muted" style={{ marginTop: 6 }}>PNG, JPG or WebP, 2 MB at most.</p>
                    </div>
                    <label className="field">Product name
                        <input className="input" value={form.name} onChange={e => set('name', e.target.value)} autoFocus />
                    </label>
                    <label className="field">Category
                        <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                            {PRODUCT_CATEGORIES.map(name => <option key={name}>{name}</option>)}
                        </select>
                    </label>
                    <label className="field">Description
                        <textarea className="input" rows="3" value={form.description} onChange={e => set('description', e.target.value)} />
                    </label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <p className="field">Pack sizes (the first one is shown on the product card)</p>
                        {form.packs.map((pack, index) => (
                            <div className="pack-block" key={index}>
                                <div className="pack-row">
                                <label className="field">Size
                                    <input className="input" placeholder="500 g" value={pack.label} onChange={e => setPack(index, 'label', e.target.value)} />
                                </label>
                                <label className="field">Price ₹
                                    <input className="input" type="number" min="0" value={pack.price} onChange={e => setPack(index, 'price', e.target.value)} />
                                </label>
                                {!enabled && (
                                    <label className="field">Stock
                                        <input className="input" type="number" min="0" step="1" value={pack.stock} onChange={e => setPack(index, 'stock', e.target.value)} />
                                    </label>
                                )}
                                <button type="button" className="icon-btn danger" aria-label={`Remove pack ${index + 1}`} disabled={form.packs.length === 1} onClick={() => set('packs', form.packs.filter((_, i) => i !== index))}><Icon name="trash" size={16} /></button>
                                </div>
                                {enabled && (
                                    <div className="city-stock" role="group" aria-label={`Stock of ${pack.label || 'this pack'} in each city`}>
                                        {warehouses.map(w => (
                                            <label className="field" key={w._id}>{w.city} stock
                                                <input className="input" type="number" min="0" step="1" placeholder="Not sold" value={pack.city[w._id] ?? ''}
                                                    onChange={e => setPack(index, 'city', { ...pack.city, [w._id]: e.target.value })} />
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {form.packs.length < MAX_PACKS && (
                            <button type="button" className="link-btn" onClick={() => set('packs', [...form.packs, { label: '', price: '', stock: '', city: {} }])}>+ Add pack size</button>
                        )}
                    </div>
                    {enabled && warehouses.length > 0 && (
                        <fieldset className="city-off" disabled={!stockReady}>
                            <legend className="field">Not selling in</legend>
                            {warehouses.map(w => (
                                <label className="row small" key={w._id}>
                                    <input type="checkbox" checked={stockReady && notSold(w._id)} onChange={e => setNotSold(w._id, e.target.checked)} />{w.city}
                                </label>
                            ))}
                            <p className="small muted">Tick a city to hide this product there. Saved with the other changes.</p>
                        </fieldset>
                    )}
                    {error && <p className="alert" role="alert">{error}</p>}
                </div>
                <footer>
                    <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={busy || !stockReady}>{isNew ? 'Add product' : 'Save changes'}</button>
                </footer>
            </form>
        </div>
    );
}

export default ProductEditor;
