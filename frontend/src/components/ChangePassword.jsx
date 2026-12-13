import { useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { PasswordStrength } from './AuthLayout';
import Icon from './Icon';

const EMPTY = { currentPassword: '', newPassword: '' };
const FIELDS = [['currentPassword', 'Current password', 'current-password'], ['newPassword', 'New password', 'new-password']];

function ChangePassword() {
    const toast = useToast();
    const [form, setForm] = useState(null);
    const [error, setError] = useState('');

    const save = async event => {
        event.preventDefault();
        setError('');
        try {
            await api('/api/auth/password', { method: 'PUT', body: form });
            setForm(null);
            toast('Password changed');
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <section className="panel">
            <div className="row between">
                <h2><Icon name="lock" size={22} />Password</h2>
                {!form && <button type="button" className="btn btn-ghost" onClick={() => { setForm(EMPTY); setError(''); }}><Icon name="edit" size={18} />Change Password</button>}
            </div>
            {form && (
                <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
                    {error && <p className="alert" role="alert">{error}</p>}
                    {FIELDS.map(([key, label, autoComplete]) => (
                        <label className="field" key={key}>{label}
                            <input className="input" type="password" required autoComplete={autoComplete} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                        </label>
                    ))}
                    <PasswordStrength value={form.newPassword} />
                    <p className="small muted">At least 8 characters, with a letter and a number. Other devices will be logged out.</p>
                    <div className="row">
                        <button type="submit" className="btn btn-primary"><Icon name="save" size={18} />Update Password</button>
                        <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
                    </div>
                </form>
            )}
        </section>
    );
}

export default ChangePassword;
