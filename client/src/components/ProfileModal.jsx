import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { updateProfile } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({ isOpen, onClose }) {
    const { user, login } = useAuth();

    const [form, setForm] = useState({ name: '', upi_id: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    // Sync form with current user context when modal opens
    useEffect(() => {
        if (isOpen && user) {
            setForm({
                name: user.name || '',
                upi_id: user.upi_id || ''
            });
            setError('');
            setSuccess(false);
        }
    }, [isOpen, user]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
        setSuccess(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            return setError("Name cannot be empty.");
        }
        if (form.upi_id && !form.upi_id.includes('@')) {
            return setError("Please enter a valid UPI ID (e.g. name@okicici).");
        }

        setLoading(true);
        setError('');
        try {
            const res = await updateProfile(form.name, form.upi_id);
            // The backend returns a brand new token containing the updated payload
            const { token, user: updatedUser } = res.data.data;

            // Re-login to update the context and localStorage
            login(updatedUser, token);

            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 1000);

        } catch (err) {
            setError(err?.response?.data?.error || "Failed to update profile.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Profile Settings">
            <form onSubmit={handleSubmit} className="p-5 space-y-4">

                <div>
                    <label className="form-label">Email</label>
                    <input
                        type="email"
                        className="form-input opacity-50 cursor-not-allowed"
                        value={user?.email || ''}
                        disabled
                    />
                    <p className="text-xs text-slate-500 mt-1 mt-1.5 ml-1">Email cannot be changed.</p>
                </div>

                <div>
                    <label className="form-label">Full Name</label>
                    <input
                        type="text"
                        name="name"
                        className="form-input"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label className="form-label">UPI ID <span className="text-slate-500 font-normal">(Optional)</span></label>
                    <input
                        type="text"
                        name="upi_id"
                        className="form-input"
                        placeholder="e.g. yourname@okicici"
                        value={form.upi_id}
                        onChange={handleChange}
                    />
                    <p className="text-xs text-slate-500 mt-1.5 ml-1">Add your UPI ID to receive payments from friends.</p>
                </div>

                {error && (
                    <div className="text-sm font-medium text-danger-400 bg-danger-500/10 border border-danger-500/20 px-3 py-2 rounded-lg">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="text-sm font-medium text-success-400 bg-success-500/10 border border-success-500/20 px-3 py-2 rounded-lg">
                        Profile updated successfully!
                    </div>
                )}

                <div className="pt-2">
                    <button
                        type="submit"
                        className="btn-primary w-full py-2.5"
                        disabled={loading || success}
                    >
                        {loading ? 'Saving...' : success ? 'Saved ✓' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
