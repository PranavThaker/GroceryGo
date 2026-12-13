import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AddressForm from './AddressForm';
import AddressText from './AddressText';
import Icon from './Icon';
import ShareButton from './ShareButton';

// The customer's saved addresses, on the profile page
function AddressBook() {
    const { user, setUser } = useAuth();
    const toast = useToast();
    // null: form closed; 'new'; otherwise the id being edited
    const [editing, setEditing] = useState(null);
    const addresses = user.addresses || [];
    const close = () => setEditing(null);

    const remove = async address => {
        if (!window.confirm('Delete this address?')) return;
        try {
            const data = await api(`/api/addresses/${address._id}`, { method: 'DELETE' });
            setUser({ ...user, addresses: data.addresses });
            toast(data.message);
        } catch (error) {
            toast(error.message, true);
        }
    };

    return (
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="row between">
                <h2><Icon name="pin" size={22} />My Addresses</h2>
                {editing !== 'new' && <button type="button" className="btn btn-ghost" onClick={() => setEditing('new')}><Icon name="plus" size={18} />Add address</button>}
            </div>
            {addresses.length === 0 && editing !== 'new' && <p className="muted">No saved addresses yet.</p>}
            {addresses.map(address => (
                <article className="address-card" key={address._id}>
                    {editing === address._id ? <AddressForm address={address} onSaved={close} onCancel={close} /> : (
                        <>
                            <span className="badge">{address.label}</span>
                            <AddressText address={address} />
                            <div className="row" style={{ gap: 8 }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setEditing(address._id)}><Icon name="edit" size={16} />Edit</button>
                                <ShareButton body={{ type: 'address', addressId: address._id }}>Share</ShareButton>
                                <button type="button" className="icon-btn danger" aria-label="Delete address" onClick={() => remove(address)}><Icon name="trash" size={16} /></button>
                            </div>
                        </>
                    )}
                </article>
            ))}
            {editing === 'new' && <AddressForm onSaved={close} onCancel={close} />}
        </section>
    );
}

export default AddressBook;
