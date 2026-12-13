import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CATEGORY_ICONS, CATEGORY_TINTS, LOW_STOCK } from '../constants/categories';
import { imageUrl, showPlaceholder } from '../utils/imageUrl';
import Icon from './Icon';
import Stars from './Stars';

function ProductCard({ product }) {
    const { isLoggedIn } = useAuth();
    const { items, addItem, setQuantity, removeItem } = useCart();
    const toast = useToast();
    const navigate = useNavigate();
    const [slide, setSlide] = useState(0);
    const [busy, setBusy] = useState(false);
    const [added, setAdded] = useState(false);
    const startX = useRef(null);

    const photos = product.images.length ? product.images : [''];
    const current = Math.min(slide, photos.length - 1);
    const pack = product.packs[0];
    const path = `/products/${product._id}`;
    const go = index => setSlide((index + photos.length) % photos.length);

    // A sideways drag changes the photo, a tap opens the product
    const release = event => {
        const moved = event.clientX - (startX.current ?? event.clientX);
        startX.current = null;
        if (Math.abs(moved) > 40) go(moved < 0 ? current + 1 : current - 1);
        else navigate(path);
    };

    // The cart line this card controls: the default pack if it is there, else another pack
    const lines = items.filter(item => item.product._id === product._id);
    const line = lines.find(item => item.pack === '') || lines[0];

    const change = async quantity => {
        setBusy(true);
        try {
            await (quantity > 0 ? setQuantity(line, quantity) : removeItem(line));
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    const add = async () => {
        if (!isLoggedIn) {
            toast('Please login to save items to your cart', true);
            return;
        }
        setBusy(true);
        try {
            await addItem(product._id);
            toast(`${product.name} added to My Cart`);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    return (
        <article className="card tilt">
            <div className="card-photo" style={{ background: CATEGORY_TINTS[product.category] }}>
                <div className="card-track" style={{ transform: `translateX(-${current * 100}%)` }}
                    onPointerDown={event => { startX.current = event.clientX; }} onPointerUp={release}>
                    {photos.map((photo, index) => (
                        <div className="card-slide" key={index}>
                            <img src={imageUrl(photo)} alt={`${product.name}, photo ${index + 1}`} onError={showPlaceholder} draggable="false" loading="lazy" />
                        </div>
                    ))}
                </div>
                <span className="badge tag row" style={{ gap: 4 }}><Icon name={CATEGORY_ICONS[product.category]} size={13} />{product.category}</span>
                {pack.stock < LOW_STOCK && (
                    <span className="badge badge-danger stock-tag">{pack.stock > 0 ? `Only ${pack.stock} left` : 'Out of stock'}</span>
                )}
                {photos.length > 1 && (
                    <>
                        <button type="button" className="icon-btn slide-btn" style={{ left: 6 }} aria-label="Previous photo" onClick={() => go(current - 1)}><Icon name="back" size={16} /></button>
                        <button type="button" className="icon-btn slide-btn" style={{ right: 6 }} aria-label="Next photo" onClick={() => go(current + 1)}><Icon name="arrow" size={16} /></button>
                        <div className="dots" aria-hidden="true">{photos.map((_, index) => <span key={index} className={index === current ? 'on' : ''} />)}</div>
                    </>
                )}
            </div>
            <div className="card-body">
                <h3><Link to={path} className="card-title">{product.name}</Link></h3>
                {product.ratingCount > 0 && <Stars value={product.ratingAverage} size={16} />}
                <p className="card-desc muted">{product.description}</p>
                <Link to={path} className="small" style={{ fontWeight: 600, textDecoration: 'underline' }}>View details</Link>
                <div className="card-foot row between">
                    <span className="price">₹{pack.price}</span>
                    {line ? (
                        <div className="in-cart">
                            <div className="stepper">
                                <button type="button" aria-label={`One less ${product.name}`} disabled={busy} onClick={() => change(line.quantity - 1)}>−</button>
                                <span aria-live="polite">{line.quantity}</span>
                                <button type="button" aria-label={`One more ${product.name}`} disabled={busy || line.quantity >= line.stock} onClick={() => change(line.quantity + 1)}>+</button>
                            </div>
                            <span className="small muted">{line.packLabel} in cart</span>
                        </div>
                    ) : (
                        <button type="button" className="btn btn-primary" onClick={add} disabled={busy || pack.stock < 1}>
                        <Icon name={added ? 'check' : 'basket'} size={18} />{added ? 'Added' : 'Add to Cart'}
                    </button>
                    )}
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
