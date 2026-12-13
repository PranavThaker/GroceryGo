import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

// Editable fields, with empty strings for anything not set
const toForm = (user) => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || ''
});

function Profile() {
    const { user, setUser, isLoggedIn } = useAuth();
    const [error, setError] = useState('');
    const [orders, setOrders] = useState([]);
    const [editing, setEditing] = useState(false);
    const [editForm, setEditForm] = useState(() => toForm(user));
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [isLoggedIn, navigate]);

    const fetchOrders = async () => {
        try {
            const data = await api('/api/orders');
            setOrders(data.orders || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    const handleEdit = () => {
        setEditForm(toForm(user));
        setError('');
        setEditing(true);
    };

    const handleCancel = () => {
        setEditing(false);
        setError('');
    };

    const handleSave = async () => {
        setError('');
        try {
            const data = await api('/api/auth/profile', { method: 'PUT', body: editForm });
            setUser(data.user);
            setEditing(false);
        } catch (error) {
            setError(error.message);
        }
    };

    // Logged out: the effect above redirects to login
    if (!user) return null;

    return (
        <div className="container mt-4">
            <div className="row">
                <div className="col-lg-8">
                    <div className="card shadow-sm">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h4 className="mb-0">Profile Information</h4>
                            {!editing && (
                                <button className="btn btn-outline-primary btn-sm" onClick={handleEdit}>
                                    <FaEdit className="me-2" />
                                    Edit Profile
                                </button>
                            )}
                        </div>
                        <div className="card-body">
                            {editing ? (
                                <form onSubmit={(e) => e.preventDefault()}>
                                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Email</label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                value={editForm.email}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Phone</label>
                                            <input
                                                type="tel"
                                                className="form-control"
                                                value={editForm.phone}
                                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Address</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editForm.address}
                                                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="d-flex gap-2">
                                        <button type="button" className="btn btn-success" onClick={handleSave}>
                                            <FaSave className="me-2" />
                                            Save Changes
                                        </button>
                                        <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                                            <FaTimes className="me-2" />
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <div className="d-flex align-items-center">
                                            <FaUser className="me-3 text-muted" />
                                            <div>
                                                <small className="text-muted">Name</small>
                                                <div className="fw-bold">{user.name || 'Not provided'}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <div className="d-flex align-items-center">
                                            <FaEnvelope className="me-3 text-muted" />
                                            <div>
                                                <small className="text-muted">Email</small>
                                                <div className="fw-bold">{user.email}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <div className="d-flex align-items-center">
                                            <FaPhone className="me-3 text-muted" />
                                            <div>
                                                <small className="text-muted">Phone</small>
                                                <div className="fw-bold">{user.phone || 'Not provided'}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <div className="d-flex align-items-center">
                                            <FaMapMarkerAlt className="me-3 text-muted" />
                                            <div>
                                                <small className="text-muted">Address</small>
                                                <div className="fw-bold">{user.address || 'Not provided'}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card shadow-sm">
                        <div className="card-header">
                            <h5 className="mb-0">Recent Orders</h5>
                        </div>
                        <div className="card-body">
                            {orders.length === 0 ? (
                                <p className="text-muted text-center">No orders yet</p>
                            ) : (
                                orders.slice(0, 5).map((order) => (
                                    <div key={order._id} className="border-bottom pb-2 mb-2">
                                        <div className="d-flex justify-content-between">
                                            <small className="text-muted">Order #{order._id.slice(-6)}</small>
                                            <small className="fw-bold">₹{order.total || 0}</small>
                                        </div>
                                        <small className="text-muted">{order.status || 'pending'}</small>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile; 