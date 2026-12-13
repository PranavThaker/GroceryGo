import { useEffect, useRef } from 'react';

const MAX_TILT = 7;

// One set of listeners for the whole site: elements with class "tilt" lean towards the mouse,
// and the header gets a shadow once the page is scrolled
export function useSiteEffects() {
    useEffect(() => {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let tilted = null;

        const level = () => {
            tilted?.style.removeProperty('--rx');
            tilted?.style.removeProperty('--ry');
            tilted = null;
        };
        const move = event => {
            if (still || event.pointerType !== 'mouse') return;
            const element = event.target.closest?.('.tilt');
            if (element !== tilted) level();
            if (!element) return;
            tilted = element;
            const box = element.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width - .5;
            const y = (event.clientY - box.top) / box.height - .5;
            element.style.setProperty('--rx', `${(-y * MAX_TILT).toFixed(2)}deg`);
            element.style.setProperty('--ry', `${(x * MAX_TILT).toFixed(2)}deg`);
        };
        const scroll = () => document.querySelector('.site-header')?.classList.toggle('scrolled', window.scrollY > 8);

        document.addEventListener('pointermove', move);
        document.documentElement.addEventListener('pointerleave', level);
        window.addEventListener('scroll', scroll, { passive: true });
        return () => {
            document.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('pointerleave', level);
            window.removeEventListener('scroll', scroll);
        };
    }, []);
}

// Fades and lifts its content in the first time it is scrolled into view
export function Reveal({ as: Tag = 'section', className = '', children, ...props }) {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            element.classList.add('seen');
            observer.disconnect();
        }, { threshold: .08 });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return <Tag ref={ref} className={`scroll-reveal ${className}`} {...props}>{children}</Tag>;
}

export function Skeletons({ count = 4 }) {
    return (
        <div className="product-grid" role="status" aria-label="Loading">
            {Array.from({ length: count }, (_, index) => <div key={index} className="skeleton" />)}
        </div>
    );
}
