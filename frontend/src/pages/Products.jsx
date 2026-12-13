import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Skeletons } from '../components/Effects';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import { CATEGORY_ICONS, PRODUCT_CATEGORIES } from '../constants/categories';
import { useProducts } from '../hooks/useProducts';

const SORTS = {
    name: (a, b) => a.name.localeCompare(b.name),
    cheap: (a, b) => a.packs[0].price - b.packs[0].price,
    costly: (a, b) => b.packs[0].price - a.packs[0].price,
    category: (a, b) => a.category.localeCompare(b.category)
};

function Products() {
    const { products, loading, error, reload } = useProducts();
    // The category lives in the address, so links and the Back button keep it
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get('category') || 'All';
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('name');

    const chooseCategory = name => setSearchParams(name === 'All' ? {} : { category: name });
    const text = search.trim().toLowerCase();
    const shown = products
        .filter(p => (category === 'All' || p.category === category) && `${p.name} ${p.description}`.toLowerCase().includes(text))
        .sort(SORTS[sort]);

    return (
        <main className="wrap page">
            <div className="title-row"><h1><Icon name="grid" size={26} />Products</h1><p className="muted">Fresh produce, dairy, bakery and grains.</p></div>

            <section className="soft-panel" aria-label="Filter and sort" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="row" style={{ alignItems: 'flex-end' }}>
                    <label className="field" style={{ flex: '3 1 300px' }}>
                        Search catalogue
                        <input type="search" className="input" placeholder="Search by product name or description..." value={search} onChange={e => setSearch(e.target.value)} />
                    </label>
                    <label className="field" style={{ flex: '1 1 220px' }}>
                        Sort by
                        <select className="input" value={sort} onChange={e => setSort(e.target.value)}>
                            <option value="name">Name (A to Z)</option>
                            <option value="cheap">Price: Low to High</option>
                            <option value="costly">Price: High to Low</option>
                            <option value="category">Category</option>
                        </select>
                    </label>
                </div>
                <div className="row" role="group" aria-label="Category" style={{ gap: 8 }}>
                    {['All', ...PRODUCT_CATEGORIES].map(name => (
                        <button key={name} type="button" className={`btn ${category === name ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={category === name} onClick={() => chooseCategory(name)}>
                            <Icon name={CATEGORY_ICONS[name]} size={16} />{name}
                        </button>
                    ))}
                </div>
            </section>

            {loading && <Skeletons count={8} />}
            {error && (
                <div className="alert" role="alert">
                    <Icon name="alert" />
                    <span style={{ flex: 1 }}>{error}</span>
                    <button type="button" className="btn btn-danger" onClick={reload}><Icon name="ret" size={18} />Retry</button>
                </div>
            )}
            {!loading && !error && shown.length === 0 && (
                <div className="panel empty">
                    <span className="empty-icon"><Icon name="search" size={26} /></span>
                    <h2>No products found</h2>
                    <p className="muted">Nothing matches your search or aisle.</p>
                    <button type="button" className="btn btn-primary" onClick={() => { setSearch(''); chooseCategory('All'); }}><Icon name="filter" size={18} />Reset Filters</button>
                </div>
            )}
            <section className="product-grid" aria-label="Products">
                {shown.map(product => <ProductCard key={product._id} product={product} />)}
            </section>
        </main>
    );
}

export default Products;
