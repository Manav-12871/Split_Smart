import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import GroupCard from '../components/GroupCard';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { getGroups, createGroup } from '../api/groups';

const GroupIcon = () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
);

function CreateGroupModal({ isOpen, onClose, onCreated }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const reset = () => { setName(''); setDescription(''); setError(''); };

    const handleClose = () => { reset(); onClose(); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return setError('Group name is required.');
        setLoading(true);
        try {
            const res = await createGroup(name.trim(), description.trim() || undefined);
            onCreated(res.data.data);
            handleClose();
        } catch (err) {
            setError(err?.response?.data?.error || 'Failed to create group.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Create a new group">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="form-label">Group Name *</label>
                    <input
                        id="create-group-name"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Goa Trip 2025"
                        value={name}
                        onChange={(e) => { setName(e.target.value); setError(''); }}
                        autoFocus
                        required
                    />
                </div>
                <div>
                    <label className="form-label">Description</label>
                    <textarea
                        id="create-group-description"
                        className="form-input resize-none"
                        rows={3}
                        placeholder="What's this group for? (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>
                {error && (
                    <p className="text-sm text-danger-400 bg-danger-500/10 border border-danger-500/20 rounded-xl px-3 py-2">
                        {error}
                    </p>
                )}
                <div className="flex gap-3 pt-1">
                    <button type="button" onClick={handleClose} className="btn-ghost flex-1">Cancel</button>
                    <button id="create-group-submit" type="submit" className="btn-primary flex-1" disabled={loading}>
                        {loading
                            ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            : 'Create Group'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const navigate = useNavigate();

    const fetchGroups = useCallback(async () => {
        try {
            const res = await getGroups();
            setGroups(res.data.data);
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchGroups(); }, [fetchGroups]);

    const handleGroupCreated = (newGroup) => {
        setGroups((prev) => [{ ...newGroup, member_count: 1 }, ...prev]);
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 animate-slide-up">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Hey, {user?.name?.split(' ')[0]} 👋
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {groups.length > 0
                                ? `You have ${groups.length} active ${groups.length === 1 ? 'group' : 'groups'}`
                                : 'Create a group to start splitting expenses'}
                        </p>
                    </div>
                    <button
                        id="open-create-group"
                        onClick={() => setShowCreate(true)}
                        className="btn-primary"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        New Group
                    </button>
                </div>

                {/* Stats bar */}
                {groups.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 animate-slide-up">
                        {[
                            { label: 'Groups', value: groups.length, icon: '🏠' },
                            { label: 'Total members', value: groups.reduce((s, g) => s + (g.member_count || 0), 0), icon: '👥' },
                            { label: 'Active splits', value: groups.length, icon: '📊' },
                        ].map((stat) => (
                            <div key={stat.label} className="glass-card px-4 py-3 flex items-center gap-3">
                                <span className="text-xl">{stat.icon}</span>
                                <div>
                                    <p className="text-lg font-bold text-white">{stat.value}</p>
                                    <p className="text-xs text-slate-500">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Groups grid */}
                {loading ? (
                    <LoadingSpinner />
                ) : groups.length === 0 ? (
                    <div className="glass-card">
                        <EmptyState
                            icon={<GroupIcon />}
                            title="No groups yet"
                            description="Create your first group to start tracking shared expenses with friends or family."
                            action={
                                <button onClick={() => setShowCreate(true)} className="btn-primary">
                                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                    </svg>
                                    Create your first group
                                </button>
                            }
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {groups.map((group, i) => (
                            <div
                                key={group.id}
                                className="animate-slide-up"
                                style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
                            >
                                <GroupCard group={group} />
                            </div>
                        ))}
                    </div>
                )}
            </main>

            <CreateGroupModal
                isOpen={showCreate}
                onClose={() => setShowCreate(false)}
                onCreated={handleGroupCreated}
            />
        </div>
    );
}
