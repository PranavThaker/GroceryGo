import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthField, AuthPanel } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

function Login() {
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    // Pages that need an account send people here and get them back afterwards
    const from = useLocation().state?.from || '/';

    const handleChange = event => {
        setForm({ ...form, [event.target.name]: event.target.value });
        setError('');
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(form);
            navigate(from, { replace: true });
        } catch (error) {
            setError(error.message);
            setLoading(false);
        }
    };

    return (
        <AuthPanel title="Welcome back" subtitle="Log in to see your cart and orders.">
            {error && <p className="alert" role="alert">{error}</p>}
            <form onSubmit={handleSubmit}>
                <AuthField icon="mail" label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} />
                <AuthField icon="lock" label="Password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={handleChange} />
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
            </form>
        </AuthPanel>
    );
}

export default Login;
