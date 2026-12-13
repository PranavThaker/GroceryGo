import { useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import vegetables from '../assets/organic_vegitable_image.png';
import fruits from '../assets/fresh_fruits_image.png';
import bakery from '../assets/bakery_image.png';
import dairy from '../assets/dairy_product_image.png';
import { Brand } from './Header';
import Icon from './Icon';

const BLOBS = [{ width: 420, height: 420, top: -140, left: -120 }, { width: 520, height: 520, bottom: -220, right: -160 }];
const PHOTOS = [
    [vegetables, { width: 220, top: '12%', left: '8%', transform: 'rotate(-8deg)' }],
    [fruits, { width: 180, bottom: '10%', left: '12%', transform: 'rotate(10deg)' }],
    [bakery, { width: 200, top: '14%', right: '9%', transform: 'rotate(9deg)' }],
    [dairy, { width: 170, bottom: '14%', right: '12%', transform: 'rotate(-10deg)' }]
];

// A decorative photo that can be dragged around, and spins when clicked
function FloatingPhoto({ src, style, depth }) {
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [spinning, setSpinning] = useState(false);
    const [dragging, setDragging] = useState(false);
    const start = useRef(null);
    const { transform, ...place } = style;

    const down = event => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX - offset.x, y: event.clientY - offset.y, fromX: event.clientX, fromY: event.clientY, moved: false };
        setDragging(true);
    };
    const move = event => {
        const from = start.current;
        if (!from) return;
        // A few pixels of wobble still count as a click
        from.moved ||= Math.hypot(event.clientX - from.fromX, event.clientY - from.fromY) > 5;
        if (from.moved) setOffset({ x: event.clientX - from.x, y: event.clientY - from.y });
    };
    const up = () => {
        if (start.current && !start.current.moved) setSpinning(true);
        start.current = null;
        setDragging(false);
    };

    return (
        <img src={src} alt="" draggable="false" className={`float${spinning ? ' spin' : ''}${dragging ? ' dragging' : ''}`}
            style={{ ...place, transform: `translate(calc(${offset.x}px + var(--mx, 0) * ${depth}px), calc(${offset.y}px + var(--my, 0) * ${depth}px)) ${transform}` }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onAnimationEnd={event => event.animationName === 'spin-once' && setSpinning(false)} />
    );
}

// The photos drift towards the mouse
const follow = event => {
    if (event.pointerType !== 'mouse') return;
    event.currentTarget.style.setProperty('--mx', (event.clientX / window.innerWidth - .5).toFixed(3));
    event.currentTarget.style.setProperty('--my', (event.clientY / window.innerHeight - .5).toFixed(3));
};

// Full-screen frame shared by Login and Sign Up
function AuthLayout() {
    const { state } = useLocation();
    return (
        <main className="auth" onPointerMove={follow}>
            {BLOBS.map((style, index) => <span key={index} className="blob" style={style} />)}
            {PHOTOS.map(([src, style], index) => <FloatingPhoto key={src} src={src} style={style} depth={24 + index * 10} />)}
            <Brand />
            <div className="auth-card">
                <nav className="auth-tabs">
                    <NavLink to="/login" state={state}>Login</NavLink>
                    <NavLink to="/signup" state={state}>Sign Up</NavLink>
                </nav>
                <Outlet />
            </div>
            <Link to="/" className="back"><Icon name="back" size={16} />Back to the store</Link>
        </main>
    );
}

// The heading and form of one page, inside the shared card
export function AuthPanel({ title, subtitle, children }) {
    return (
        <div className="auth-panel">
            <div>
                <h1>{title}</h1>
                <p className="muted" style={{ textAlign: 'center' }}>{subtitle}</p>
            </div>
            {children}
        </div>
    );
}

export function AuthField({ icon, label, type, ...props }) {
    const [shown, setShown] = useState(false);
    const isPassword = type === 'password';

    return (
        <div className="auth-input">
            <Icon name={icon} />
            <input className="input" type={isPassword && shown ? 'text' : type} aria-label={label} placeholder={label} required {...props} />
            {isPassword && (
                <button type="button" className="link-btn reveal" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button>
            )}
        </div>
    );
}

// How hard a new password is to guess, from 0 to 4. A hint only; the server sets the minimum.
export function PasswordStrength({ value }) {
    if (!value) return null;
    const score = [value.length >= 8, /[a-z]/.test(value) && /[A-Z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
    const word = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][score];

    return (
        <div className={`strength level-${score}`} role="status">
            <span className="bars">{[1, 2, 3, 4].map(step => <i key={step} className={step <= score ? 'on' : ''} />)}</span>
            <span className="small muted">{word} password</span>
        </div>
    );
}

export default AuthLayout;
