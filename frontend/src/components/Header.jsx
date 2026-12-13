import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShopLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import Icon from './Icon';

export function Brand() {
    return (
        <Link to="/" className="brand">
            <span className="brand-mark"><Icon name="leaf" /></span>
            GroceryGo
        </Link>
    );
}

function Header() {
    const { user, isLoggedIn, isAdmin, logout } = useAuth();
    const { count } = useCart();
    const toast = useToast();
    const { enabled, warehouse, openPicker } = useShopLocation();
    // While managing products the admin is editing, not shopping
    const { pathname } = useLocation();
    const managing = isAdmin && pathname === '/products';

    const signOut = () => logout().catch(error => toast(error.message, true));

    return (
        <header className="site-header">
            <div className="wrap">
                <Brand />
                <nav className="main-nav" aria-label="Main">
                    <NavLink to="/" end><Icon name="home" size={16} />Home</NavLink>
                    <NavLink to="/products"><Icon name="grid" size={16} />Products</NavLink>
                </nav>
                <div className="row">
                    {enabled && !managing && (
                        <button type="button" className="btn btn-on-dark" onClick={openPicker} aria-label="Change delivery city">
                            <Icon name="pin" size={18} />{warehouse?.city || 'Choose city'} ▾
                        </button>
                    )}
                    {!managing && (
                        <Link to="/cart" className="btn btn-on-dark">
                            <Icon name="basket" size={18} /><span>My Cart (<span className="cart-count" key={count}>{count}</span>)</span>
                        </Link>
                    )}
                    {isAdmin && <Link to="/admin" className="btn btn-on-dark"><Icon name="chart" size={18} />Admin</Link>}
                    {isLoggedIn ? (
                        <>
                            <Link to="/profile" className="btn btn-sun">{user?.photo ? <Avatar user={user} small /> : <Icon name="user" size={18} />}My Profile</Link>
                            <button type="button" className="btn btn-on-dark" onClick={signOut}><Icon name="logout" size={18} />Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-on-dark"><Icon name="login" size={18} />Login</Link>
                            <Link to="/signup" className="btn btn-sun"><Icon name="userPlus" size={18} />Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;
