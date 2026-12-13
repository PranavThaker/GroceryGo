import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { AuthField, AuthPanel, PasswordStrength } from '../components/AuthLayout';

function Signup() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { state } = useLocation();

    useEffect(() => {
        if (!done) return undefined;
        const timer = setTimeout(() => navigate('/login', { state }), 2000);
        return () => clearTimeout(timer);
    }, [done, navigate, state]);

    const handleChange = event => {
        setForm({ ...form, [event.target.name]: event.target.value });
        setError('');
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api('/api/auth/signup', { method: 'POST', body: form });
            setDone(true);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPanel title="Create your account" subtitle="Fresh groceries are a few details away.">
            {error && <p className="alert" role="alert">{error}</p>}
            {done && <p className="alert ok" role="status">Account created successfully! Please login.</p>}
            <form onSubmit={handleSubmit}>
                <AuthField icon="user" label="Username" type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} />
                <AuthField icon="mail" label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} />
                <AuthField icon="lock" label="Password" type="password" name="password" autoComplete="new-password" value={form.password} onChange={handleChange} />
                <PasswordStrength value={form.password} />
                <p className="small muted">At least 8 characters, with a letter and a number.</p>
                <button type="submit" className="btn btn-primary btn-block" disabled={loading || done}>{loading ? 'Creating Account...' : 'Sign Up'}</button>
            </form>
        </AuthPanel>
    );
}

export default Signup;
