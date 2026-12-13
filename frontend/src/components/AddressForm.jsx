import { useState } from 'react';
import { api } from '../api/client';
import { STATES } from '../constants/states';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Icon from './Icon';

const blank = user => ({
    label: 'Home',
    name: user.name || '',
    phone: user.phone || '',
    // An address saved before the address book existed starts off the first one
    line1: user.addresses?.length ? '' : (user.address || '').slice(0, 100),
    line2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: ''
});

// Adds an address, or edits the one given
function AddressForm({ address, onSaved, onCancel }) {
    const { user, setUser } = useAuth();
    const toast = useToast();
    const [form, setForm] = useState(() => address ? { ...address } : blank(user));
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    // Every input shares these, keyed by the field it edits
    const bind = key => ({ className: 'input', value: form[key], onChange: event => setForm({ ...form, [key]: event.target.value }) });

    const save = async event => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const data = await api(address ? `/api/addresses/${address._id}` : '/api/addresses', { method: address ? 'PUT' : 'POST', body: form });
            setUser({ ...user, addresses: data.addresses });
            toast(data.message);
            onSaved(data.address);
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    };

    return (
        <form className="address-form" onSubmit={save}>
            <label className="field">Full name
                <input {...bind('name')} required minLength="2" maxLength="60" autoComplete="name" />
            </label>
            <label className="field">Mobile number
                <input {...bind('phone')} type="tel" required pattern="(\+91|0)?[\s\-]?[6-9][0-9\s\-]{9,11}" title="A 10 digit mobile number" autoComplete="tel" />
            </label>
            <label className="field full">Flat, house no. and building
                <input {...bind('line1')} required minLength="3" maxLength="100" autoComplete="address-line1" />
            </label>
            <label className="field full">Street and area
                <input {...bind('line2')} required minLength="3" maxLength="100" autoComplete="address-line2" />
            </label>
            <label className="field full">Landmark (optional)
                <input {...bind('landmark')} maxLength="80" />
            </label>
            <label className="field">PIN code
                <input {...bind('pincode')} required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength="6" title="A 6 digit PIN code" autoComplete="postal-code" />
            </label>
            <label className="field">City
                <input {...bind('city')} required minLength="2" maxLength="50" autoComplete="address-level2" />
            </label>
            <label className="field">State
                <select {...bind('state')} required autoComplete="address-level1">
                    <option value="">Choose a state</option>
                    {STATES.map(name => <option key={name}>{name}</option>)}
                </select>
            </label>
            <label className="field">Save as
                <select {...bind('label')}>
                    <option>Home</option>
                    <option>Work</option>
                    <option>Other</option>
                </select>
            </label>
            {error && <p className="alert full" role="alert">{error}</p>}
            <div className="row full">
                <button type="submit" className="btn btn-primary" disabled={busy}><Icon name="save" size={18} />Save address</button>
                {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
            </div>
        </form>
    );
}

export default AddressForm;
