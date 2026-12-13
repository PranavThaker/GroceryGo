import { Link } from 'react-router-dom';
import { CATEGORY_ICONS } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { Brand } from './Header';
import Icon from './Icon';

function Footer() {
    const { isLoggedIn } = useAuth();

    return (
        <footer className="site-footer">
            <div className="wrap columns">
                <div style={{ flex: '2 1 320px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
                    <Brand />
                    <p style={{ maxWidth: 360, color: 'var(--pale)' }}>Your trusted online grocery store. Fresh, quality products delivered right to your doorstep.</p>
                    <Link to="/products" className="btn btn-sun">Start Shopping<Icon name="arrow" size={18} /></Link>
                </div>
                <nav aria-label="Shop">
                    <h2>Shop</h2>
                    {['Vegetables', 'Fruits', 'Dairy', 'Bakery'].map(name => <Link key={name} to={`/products?category=${name}`}><Icon name={CATEGORY_ICONS[name]} size={16} />{name}</Link>)}
                    <Link to="/products"><Icon name="grid" size={16} />All products</Link>
                </nav>
                <nav aria-label="Your account">
                    <h2>Your account</h2>
                    {!isLoggedIn && <><Link to="/login"><Icon name="login" size={16} />Login</Link><Link to="/signup"><Icon name="userPlus" size={16} />Sign Up</Link></>}
                    <Link to="/cart"><Icon name="basket" size={16} />My Cart</Link>
                    {isLoggedIn && <Link to="/profile"><Icon name="user" size={16} />My Profile</Link>}
                </nav>
            </div>
            <div className="legal"><div className="wrap">© {new Date().getFullYear()} GroceryGo. All rights reserved.</div></div>
        </footer>
    );
}

export default Footer;
