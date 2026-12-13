import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Skeletons } from '../components/Effects';
import Icon from '../components/Icon';
import ProductEditor from '../components/ProductEditor';
import { CATEGORY_TINTS, LOW_STOCK, PRODUCT_CATEGORIES } from '../constants/categories';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../hooks/useProducts';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

const isLow = product => product.packs.some(pack => pack.stock < LOW_STOCK);

function Card({ product, onEdit, onDelete }) {
    const [confirming, setConfirming] = useState(false);
    const stock = product.packs.reduce((sum, pack) => sum + pack.stock, 0);

    return (
        <article className="card tilt">
            <div className="card-photo" style={{ background: CATEGORY_TINTS[product.category] }}>
                <div className="card-slide"><img src={imageUrl(product.images[0])} alt={product.name} onError={showPlaceholder} /></div>
                <span className="badge tag">{product.category}</span>
                <span className={`badge stock-tag ${isLow(product) ? 'badge-danger' : 'badge-ok'}`}>{stock} in stock</span>
            </div>
            <div className="card-body">
                <h3 className="card-title">{product.name}</h3>
                <p className="small muted">
                    Stock: {product.packs.map(pack => `${pack.label}: ${pack.stock}`).join(' · ')}
                </p>
                <p className="price">₹{product.packs[0].price}</p>
                <div className="card-foot row between">
                    {confirming ? (
                        <>
                            <strong className="small">Delete this product?</strong>
                            <span className="row" style={{ gap: 8 }}>
                                <button type="button" className="btn btn-danger" onClick={() => onDelete(product)}>Delete</button>
                                <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>Keep</button>
                            </span>
                        </>
                    ) : (
                        <>
                            <button type="button" className="btn btn-primary" onClick={() => onEdit(product)}><Icon name="edit" size={18} />Edit product</button>
                            <button type="button" className="icon-btn danger" aria-label={`Delete ${product.name}`} onClick={() => setConfirming(true)}><Icon name="trash" size={18} /></button>
                        </>
                    )}
                </div>
            </div>
        </article>
    );
}

function AdminProducts() {
    const toast = useToast();
    const { warehouses } = useShopLocation();
    // '' shows the stock of all cities added up
    const [city, setCity] = useState('');
    const { products, loading, error, reload } = useProducts({ all: true, warehouse: city });
    const cityName = warehouses.find(w => w._id === city)?.city;
    const [search, setSearch] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get('category') || 'All';
    const setCategory = name => setSearchParams(name === 'All' ? {} : { category: name }, { replace: true });
    const [lowOnly, setLowOnly] = useState(false);
    const [editing, setEditing] = useState(null);

    const shown = products
        .filter(p => (category === 'All' || p.category === category) && (!lowOnly || isLow(p)) && p.name.toLowerCase().includes(search.trim().toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name));

    const remove = async product => {
        try {
            const data = await api(`/api/products/${product._id}`, { method: 'DELETE' });
            toast(data.message);
            await reload();
        } catch (error) {
            toast(error.message, true);
        }
    };

    return (
        <main style={{ flex: 1 }}>
            <div className="admin-bar">
                <div className="wrap">
                    <strong style={{ color: 'var(--sun)' }}>Admin mode</strong>
                    <div className="row">
                        <Link to="/admin" className="btn btn-on-dark"><Icon name="chart" size={18} />Dashboard</Link>
                        <button type="button" className="btn btn-sun" onClick={() => setEditing({})}><Icon name="plus" size={18} />Add product</button>
                    </div>
                </div>
            </div>
            <div className="wrap page">
                <div className="title-row">
                    <h1><Icon name="box" size={26} />Manage Products</h1>
                    <p className="muted">{products.length} products{cityName ? ` sold in ${cityName}` : ''}, {products.filter(isLow).length} low on stock</p>
                </div>
                <section className="soft-panel row" aria-label="Filters" style={{ alignItems: 'flex-end' }}>
                    <label className="field" style={{ flex: '3 1 280px' }}>Search
                        <input type="search" className="input" placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)} />
                    </label>
                    {warehouses.length > 0 && (
                        <label className="field" style={{ flex: '1 1 200px' }}>City stock
                            <select className="input" value={city} onChange={e => setCity(e.target.value)}>
                                <option value="">All cities (total)</option>
                                {warehouses.map(w => <option key={w._id} value={w._id}>{w.city}</option>)}
                            </select>
                        </label>
                    )}
                    <label className="field" style={{ flex: '1 1 200px' }}>Category
                        <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                            {['All', ...PRODUCT_CATEGORIES].map(name => <option key={name}>{name}</option>)}
                        </select>
                    </label>
                    <label className="row small" style={{ minHeight: 44, fontWeight: 600, gap: 8 }}>
                        <input type="checkbox" checked={lowOnly} onChange={e => setLowOnly(e.target.checked)} />Low stock only
                    </label>
                </section>
                {loading && <Skeletons count={8} />}
                {error && <p className="alert" role="alert">{error}</p>}
                {!loading && !error && shown.length === 0 && <p className="muted">No products match these filters.</p>}
                <div className="product-grid">
                    {shown.map(product => <Card key={product._id} product={product} onEdit={setEditing} onDelete={remove} />)}
                </div>
            </div>
            {editing && (
                <ProductEditor product={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />
            )}
        </main>
    );
}

export default AdminProducts;
