import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import Stars from '../components/Stars';
import { CATEGORY_TINTS, LOW_STOCK } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../hooks/useProducts';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';

const PERKS = [['truck', 'Home delivery', 'To your door'], ['pin', 'Local stock', 'For your city'], ['shield', 'Cash on delivery', 'At your door']];

function Details({ id }) {
    const { isLoggedIn } = useAuth();
    const { addItem } = useCart();
    const { warehouseId } = useShopLocation();
    const toast = useToast();
    const { products } = useProducts();
    const [loaded, setProduct] = useState(null);
    const [rating, setRating] = useState(null);
    const [error, setError] = useState('');
    const [photo, setPhoto] = useState(0);
    const [packIndex, setPackIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const [found, feedback] = await Promise.all([api(`/api/products/${id}${warehouseId ? `?warehouse=${warehouseId}` : ''}`), api(`/api/products/${id}/review`)]);
            setProduct(found);
            setRating(feedback);
        } catch (error) {
            setError(error.message);
        }
    }, [id, warehouseId]);

    useEffect(() => { load(); }, [load, isLoggedIn]);

    const product = loaded || products.find(item => item._id === id);

    if (error) return <main className="wrap page"><p className="alert" role="alert">{error}</p><Link to="/products">Back to all products</Link></main>;
    if (!product) return <main className="wrap page"><div className="spinner" aria-label="Loading" /></main>;

    const pack = product.packs[packIndex] ?? product.packs[0];
    const photos = product.images.length ? product.images : [''];
    const tint = CATEGORY_TINTS[product.category];
    // The pack size is chosen below, so it is left out of the heading
    const title = product.name.replace(/\s+\d+(\.\d+)?\s?(kg|g|ml|l|pcs)$/i, '');
    const stockText = pack.stock <= 0 ? 'Out of stock' : pack.stock < LOW_STOCK ? `Only ${pack.stock} left` : 'In stock';
    const related = products.filter(p => p.category === product.category && p._id !== product._id).slice(0, 4);

    const add = async () => {
        if (!isLoggedIn) {
            toast('Please login to save items to your cart', true);
            return;
        }
        setBusy(true);
        try {
            await addItem(product._id, { pack: pack.label, quantity });
            toast(`${quantity} x ${title} (${pack.label}) added to My Cart`);
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="wrap page">
            <nav className="row small muted" aria-label="Breadcrumb" style={{ gap: 10 }}>
                <Link to="/products" className="link-btn"><Icon name="back" size={16} />All products</Link>
                <span>/</span><Link to={`/products?category=${product.category}`}>{product.category}</Link>
                <span>/</span><span>{title}</span>
            </nav>

            <div className="detail">
                <div className="gallery" style={{ background: tint }}>
                    {pack.stock < LOW_STOCK && <span className="badge badge-danger">{stockText}</span>}
                    <div className="gallery-main"><img key={photos[photo]} src={imageUrl(photos[photo])} alt={product.name} onError={showPlaceholder} /></div>
                    {photos.length > 1 && (
                        <div className="thumbs">
                            {photos.map((item, index) => (
                                <button type="button" key={index} className={`thumb${index === photo ? ' on' : ''}`} aria-label={`Photo ${index + 1}`} onClick={() => setPhoto(index)}>
                                    <img src={imageUrl(item)} alt="" onError={showPlaceholder} />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="buy">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <span className="badge row" style={{ gap: 4 }}><Icon name="tag" size={13} />{product.category}</span>
                        <h1>{title}</h1>
                        {product.ratingCount > 0 && <Stars value={product.ratingAverage} size={22} />}
                    </div>

                    <div className="price-row"><span className="price">₹{pack.price}</span><span className="muted">for {pack.label}</span></div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <p className="small muted" style={{ fontWeight: 600 }}>{product.packs.length > 1 ? 'Choose a pack size' : 'Pack size'}</p>
                        <div className="packs" role="group" aria-label="Pack size">
                            {product.packs.map((item, index) => (
                                <button type="button" key={item.label} className={`pack${index === packIndex ? ' on' : ''}`} aria-pressed={index === packIndex}
                                    onClick={() => { setPackIndex(index); setQuantity(1); }}>
                                    <strong>{item.label}</strong><span className="small">₹{item.price}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {pack.stock < LOW_STOCK ? (
                        <div className="low-stock" role="status">
                            <span className="row" style={{ gap: 8 }}><Icon name="alert" />{pack.stock > 0 ? `Hurry, only ${pack.stock} left` : 'Out of stock'}</span>
                            <div className="meter"><div style={{ width: `${pack.stock * (100 / LOW_STOCK)}%` }} /></div>
                        </div>
                    ) : <p className="row" style={{ gap: 8, color: '#28500e', fontWeight: 600 }}><Icon name="check" size={18} />In stock</p>}

                    <div className="row">
                        <div className="stepper">
                            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                            <span>{quantity}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(Math.min(Math.max(pack.stock, 1), quantity + 1))}>+</button>
                        </div>
                        <button type="button" className="btn btn-primary btn-block" style={{ flex: '1 1 220px', width: 'auto' }} onClick={add} disabled={busy || pack.stock < 1}>
                            <Icon name="basket" />Add to Cart · ₹{pack.price * quantity}
                        </button>
                    </div>

                    <div className="perks">
                        {PERKS.map(([icon, heading, text]) => (
                            <div className="perk" key={heading}>
                                <Icon name={icon} size={22} />
                                <div><p className="small" style={{ fontWeight: 600, color: 'var(--ink)' }}>{heading}</p><p className="small muted">{text}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="two-col">
                <section className="panel wide">
                    <h2><Icon name="info" size={22} />About this product</h2>
                    <p className="muted" style={{ marginTop: 12, lineHeight: 1.7 }}>{product.description || 'No description yet.'}</p>
                    <dl className="facts">
                        <div><dt>Category</dt><dd>{product.category}</dd></div>
                        <div><dt>Selected pack</dt><dd>{pack.label}</dd></div>
                        <div><dt>Availability</dt><dd>{stockText}</dd></div>
                    </dl>
                </section>

                {rating?.canReview && (
                    <section className="panel narrow">
                        <h2><Icon name="edit" size={22} />Your rating</h2>
                        <StarRating productId={product._id} value={rating.mine} onSaved={load} />
                    </section>
                )}
            </div>

            {related.length > 0 && (
                <section style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 24 }}>
                    <h2 className="head" style={{ fontSize: 28 }}>You may also like</h2>
                    <div className="product-grid">{related.map(item => <ProductCard key={item._id} product={item} />)}</div>
                </section>
            )}
        </main>
    );
}

// A new product starts again with its own photo, pack and quantity
function ProductDetail() {
    const { id } = useParams();
    return <Details key={id} id={id} />;
}

export default ProductDetail;
