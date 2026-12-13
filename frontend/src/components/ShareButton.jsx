import { useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import Icon from './Icon';

// Makes a link to a copy of the cart or of one address: body says which
function ShareButton({ body, children }) {
    const toast = useToast();
    const [link, setLink] = useState('');
    const [busy, setBusy] = useState(false);

    const copy = async url => {
        try {
            await navigator.clipboard.writeText(url);
            toast('Link copied');
        } catch {
            toast('Select the link and copy it', true);
        }
    };

    const share = async () => {
        setBusy(true);
        try {
            const data = await api('/api/shares', { method: 'POST', body });
            const url = `${window.location.origin}/share/${data.token}`;
            setLink(url);
            await copy(url);
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    if (!link) {
        return <button type="button" className="btn btn-ghost" onClick={share} disabled={busy}><Icon name="share" size={18} />{children}</button>;
    }

    return (
        <div className="share-box">
            <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                <input className="input" readOnly value={link} aria-label="Share link" onFocus={event => event.target.select()} />
                <button type="button" className="btn btn-primary" onClick={() => copy(link)}>Copy</button>
            </div>
            <p className="small muted">Works for 7 days, for anyone signed in to GroceryGo who has it.</p>
        </div>
    );
}

export default ShareButton;
