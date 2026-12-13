import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Reveal, Skeletons } from '../components/Effects';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import { CATEGORY_ICONS } from '../constants/categories';
import { useProducts } from '../hooks/useProducts';
import vegetables from '../assets/organic_vegitable_image.png';
import fruits from '../assets/fresh_fruits_image.png';
import beverages from '../assets/bottles_image.png';
import snacks from '../assets/maggi_image.png';
import dairy from '../assets/dairy_product_image.png';
import bakery from '../assets/bakery_image.png';
import grains from '../assets/grain_image.png';

const WORDS = ['Vegetables', 'Fruits', 'Dairy', 'Bread'];
const FEATURES = [
    ['truck', 'Fast Delivery', 'At your door in minutes'],
    ['leaf', 'Fresh Products', 'Picked for quality'],
    ['ret', 'Easy Returns', 'Simple replacements'],
    ['shield', 'Cash on Delivery', 'Pay at your door']
];
const AISLES = [
    ['Vegetables', 'Greens & roots', vegetables, 'half'],
    ['Fruits', 'Orchard picks', fruits, 'half'],
    ['Dairy', 'Milk & paneer', dairy, ''],
    ['Bakery', 'Loaves & cakes', bakery, ''],
    ['Beverages', 'Cold drinks', beverages, ''],
    ['Snacks', 'Instant food', snacks, 'half'],
    ['Grains', 'Rice & cereals', grains, 'half']
];
const PICKS = ['Tomato 1 kg', 'Brown Bread 400g', 'Amul Milk 1L', 'Mango 1 kg'];

// Soft spheres drifting behind the hero
const BUBBLES = [
    { '--tone': '#f2c94c', width: 70, height: 70, top: '10%', left: '46%' },
    { '--tone': '#e76f51', width: 38, height: 38, bottom: '14%', left: '40%', animationDelay: '-2s' },
    { '--tone': '#78a65a', width: 120, height: 120, bottom: -40, right: '4%', animationDelay: '-4s' },
    { '--tone': '#c0edd4', width: 26, height: 26, top: '18%', right: '8%', animationDelay: '-1s' }
];

// Types and erases one word after another
function TypedWord() {
    const [text, setText] = useState(WORDS[0]);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        let word = 0, length = WORDS[0].length, step = -1, pause = 14;
        const timer = setInterval(() => {
            if (pause > 0) { pause--; return; }
            length += step;
            if (length <= 0) { step = 1; word = (word + 1) % WORDS.length; }
            if (step === 1 && length >= WORDS[word].length) { step = -1; pause = 14; }
            setText(WORDS[word].slice(0, Math.max(length, 0)));
        }, 110);
        return () => clearInterval(timer);
    }, []);

    return <span style={{ color: 'var(--sun)' }}>{text}</span>;
}

function Home() {
    const { products, loading, error } = useProducts();
    const chosen = PICKS.map(name => products.find(p => p.name === name)).filter(Boolean);
    const picks = chosen.length === PICKS.length ? chosen : products.slice(0, 4);

    return (
        <main style={{ flex: 1 }}>
            <section className="hero">
                {BUBBLES.map((style, index) => <span key={index} className="bubble" style={style} />)}
                <div className="wrap">
                    <div className="hero-text">
                        <span className="badge badge-tomato row" style={{ gap: 6 }}><Icon name="sparkle" size={14} />Today's Fresh Dispatch</span>
                        <h1>Fresh <TypedWord /><span style={{ color: 'var(--tomato)' }}>|</span></h1>
                        <p style={{ maxWidth: 520, fontSize: 17, color: 'var(--pale)' }}>Delivered at your door in minutes! Vegetables, fruit, dairy and freshly baked loaves.</p>
                        <div className="row">
                            <Link to="/products" className="btn btn-sun">Shop Now<Icon name="arrow" size={18} /></Link>
                            <a href="#aisles" className="btn btn-on-dark"><Icon name="grid" size={18} />Explore 7 Aisles</a>
                        </div>
                    </div>
                    <div className="hero-photos">
                        <div className="photo-frame tilt" style={{ flex: 2, minWidth: 0 }}><img src={vegetables} alt="Fresh vegetables" style={{ height: 320 }} /></div>
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="photo-frame tilt"><img src={fruits} alt="Fresh fruits" style={{ height: 140 }} /></div>
                            <div style={{ border: '1px solid var(--leaf)', background: '#002114', borderRadius: 8, padding: 12 }}>
                                <span className="mono" style={{ display: 'block', color: 'var(--sun)' }}>7 Categories</span>
                                <span className="small" style={{ color: 'var(--pale)' }}>Sourced every morning</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Reveal className="features" aria-label="Service features">
                <div className="wrap">
                    {FEATURES.map(([icon, title, text]) => (
                        <div className="feature" key={title}>
                            <span className="round"><Icon name={icon} /></span>
                            <div><h2 style={{ fontSize: 16 }}>{title}</h2><p className="small muted">{text}</p></div>
                        </div>
                    ))}
                </div>
            </Reveal>

            <Reveal className="wrap aisles" id="aisles">
                <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <span className="badge badge-sun">7 Market Aisles</span>
                    <h2 className="head" style={{ fontSize: 36 }}>Everything for Tonight's Table</h2>
                    <p className="muted">Select a category to jump straight into fresh stock.</p>
                    <Link to="/products" style={{ fontWeight: 600 }}>Browse full catalogue</Link>
                </div>
                <div className="aisle-tiles">
                    {AISLES.map(([name, text, image, size]) => (
                        <Link key={name} to={`/products?category=${name}`} className={`aisle tilt ${size}`}>
                            <img src={image} alt="" />
                            <span style={{ flex: 1 }}>
                                <strong className="row" style={{ gap: 6, fontSize: 16 }}><Icon name={CATEGORY_ICONS[name]} size={16} />{name}</strong>
                                <span className="small muted">{text}</span>
                            </span>
                            <Icon name="arrow" size={18} />
                        </Link>
                    ))}
                </div>
            </Reveal>

            <Reveal style={{ background: 'var(--soft)', borderTop: '1px solid var(--line)' }}>
                <div className="wrap" style={{ paddingTop: 64, paddingBottom: 64, display: 'flex', flexDirection: 'column', gap: 32 }}>
                    <div><h2 className="head" style={{ fontSize: 36 }}><Icon name="sparkle" size={28} />Quick Picks</h2><p className="muted">Four daily favourites.</p></div>
                    {loading && <Skeletons />}
                    {error && <p className="alert" role="alert">{error}</p>}
                    <div className="product-grid">
                        {picks.map(product => <ProductCard key={product._id} product={product} />)}
                    </div>
                </div>
            </Reveal>
        </main>
    );
}

export default Home;
