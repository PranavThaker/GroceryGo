import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

function NotFound() {
    return (
        <main className="wrap page" style={{ alignItems: 'center', justifyContent: 'center' }}>
            <div className="empty" style={{ background: 'var(--green)', color: '#fff', borderRadius: 14, maxWidth: 576 }}>
                <span className="badge badge-tomato" style={{ alignSelf: 'center' }}>ERROR 404</span>
                <p className="big-404" aria-hidden="true">404</p>
                <h1 className="head" style={{ fontSize: 36 }}>Page Not Found</h1>
                <p style={{ color: 'var(--pale)' }}>The aisle you are looking for is not on our shelves. Head back to browse fresh groceries.</p>
                <Link to="/" className="btn btn-sun"><Icon name="back" size={18} />Back to Home</Link>
            </div>
        </main>
    );
}

export default NotFound;
