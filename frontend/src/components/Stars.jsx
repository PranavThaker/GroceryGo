const STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z';

export function Star({ size = 16 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={STAR} />
        </svg>
    );
}

// Shows a value to the nearest half star
function Stars({ value, size = 16 }) {
    const rounded = Math.round(value * 2) / 2;

    return (
        <span className="stars" role="img" aria-label={`${rounded} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map(n => (
                <span key={n} style={{ position: 'relative', width: size, height: size }}>
                    <span className="off" style={{ position: 'absolute', inset: 0 }}><Star size={size} /></span>
                    <span style={{ position: 'absolute', inset: 0, width: `${Math.max(0, Math.min(1, rounded - n + 1)) * 100}%`, overflow: 'hidden' }}><Star size={size} /></span>
                </span>
            ))}
        </span>
    );
}

export default Stars;
