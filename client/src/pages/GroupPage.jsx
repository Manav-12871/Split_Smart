import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import ExpenseItem from '../components/ExpenseItem';
import BalanceCard from '../components/BalanceCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { getGroup, getBalances, addMember } from '../api/groups';
import { getExpenses, createExpense } from '../api/expenses';

// ─── Add Expense Modal ────────────────────────────────────────────────────────

function AddExpenseModal({ isOpen, onClose, groupId, members, onCreated }) {
    const { user } = useAuth();
    const [form, setForm] = useState({
        description: '',
        amount: '',
        paid_by: String(user?.id ?? ''),
        split_type: 'equal',
    });
    const [customSplits, setCustomSplits] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const reset = () => {
        setForm({ description: '', amount: '', paid_by: String(user?.id ?? ''), split_type: 'equal' });
        setCustomSplits({});
        setError('');
    };

    const handleClose = () => { reset(); onClose(); };

    const set = (key) => (e) => {
        setForm((f) => ({ ...f, [key]: e.target.value }));
        setError('');
    };

    // Auto-initialise custom split inputs when switching to custom
    useEffect(() => {
        if (form.split_type === 'custom' && members) {
            setCustomSplits(
                Object.fromEntries(members.map((m) => [m.id, customSplits[m.id] ?? '']))
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.split_type, members]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const numAmount = parseFloat(form.amount);
        if (!form.description.trim()) return setError('Description is required.');
        if (isNaN(numAmount) || numAmount <= 0) return setError('Enter a valid positive amount.');

        let payload = {
            description: form.description.trim(),
            amount: numAmount,
            paid_by: parseInt(form.paid_by, 10),
            split_type: form.split_type,
        };

        if (form.split_type === 'custom') {
            const splits = members.map((m) => ({
                user_id: m.id,
                amount_owed: parseFloat(customSplits[m.id] || 0),
            }));
            const total = splits.reduce((s, sp) => s + sp.amount_owed, 0);
            if (Math.abs(total - numAmount) > 0.01) {
                return setError(`Custom amounts (${total.toFixed(2)}) must equal total (${numAmount.toFixed(2)}).`);
            }
            payload.splits = splits;
        }

        setLoading(true);
        try {
            const res = await createExpense(groupId, payload);
            onCreated(res.data.data);
            handleClose();
        } catch (err) {
            setError(err?.response?.data?.error || 'Failed to add expense.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Add an expense">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="form-label">Description *</label>
                    <input type="text" className="form-input" placeholder="e.g. Dinner, Hotel, Uber" value={form.description} onChange={set('description')} autoFocus required />
                </div>
                <div>
                    <label className="form-label">Amount (₹) *</label>
                    <input id="expense-amount" type="number" step="0.01" min="0.01" className="form-input" placeholder="0.00" value={form.amount} onChange={set('amount')} required />
                </div>
                <div>
                    <label className="form-label">Paid by</label>
                    <select className="form-input" value={form.paid_by} onChange={set('paid_by')}>
                        {members?.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}{m.id === user?.id ? ' (you)' : ''}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="form-label">Split type</label>
                    <div className="flex gap-2">
                        {['equal', 'custom'].map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setForm((f) => ({ ...f, split_type: t }))}
                                className={`flex-1 py-2 text-sm font-semibold rounded-xl border transition-all duration-200 ${form.split_type === t
                                    ? 'border-brand-500/60 bg-brand-500/10 text-brand-400'
                                    : 'border-white/[0.06] text-slate-500 hover:text-slate-300 hover:border-white/[0.12]'
                                    }`}
                            >
                                {t.charAt(0).toUpperCase() + t.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Custom splits */}
                {form.split_type === 'custom' && members && (
                    <div className="space-y-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <p className="text-xs text-slate-500 font-medium mb-2">Enter each person's share</p>
                        {members.map((m) => (
                            <div key={m.id} className="flex items-center gap-3">
                                <Avatar name={m.name} size="sm" />
                                <span className="text-xs text-slate-300 flex-1">{m.name}</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    className="form-input w-24 py-1.5 text-right"
                                    value={customSplits[m.id] ?? ''}
                                    onChange={(e) => setCustomSplits((prev) => ({ ...prev, [m.id]: e.target.value }))}
                                />
                            </div>
                        ))}
                    </div>
                )}

                {error && (
                    <p className="text-sm text-danger-400 bg-danger-500/10 border border-danger-500/20 rounded-xl px-3 py-2">
                        {error}
                    </p>
                )}

                <div className="flex gap-3 pt-1">
                    <button type="button" onClick={handleClose} className="btn-ghost flex-1">Cancel</button>
                    <button id="add-expense-submit" type="submit" className="btn-primary flex-1" disabled={loading}>
                        {loading
                            ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            : 'Add Expense'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

// ─── Tab bar ─────────────────────────────────────────────────────────────────

const TABS = ['Expenses', 'Balances', 'Members'];

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function GroupPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [group, setGroup] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [balances, setBalances] = useState({ transactions: [], balances: [] });
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('Expenses');
    const [showAdd, setShowAdd] = useState(false);

    // Add member state
    const [memberEmail, setMemberEmail] = useState('');
    const [memberLoading, setMemberLoading] = useState(false);
    const [memberError, setMemberError] = useState('');
    const [memberSuccess, setMemberSuccess] = useState('');

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [gRes, eRes, bRes] = await Promise.all([
                getGroup(id),
                getExpenses(id),
                getBalances(id),
            ]);
            setGroup(gRes.data.data);
            setExpenses(eRes.data.data);
            setBalances(bRes.data.data);
        } catch {
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleExpenseCreated = (expense) => {
        setExpenses((prev) => [expense, ...prev]);
        getBalances(id).then((r) => setBalances(r.data.data)).catch(() => { });
    };

    const handleExpenseDeleted = (expenseId) => {
        setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
        getBalances(id).then((r) => setBalances(r.data.data)).catch(() => { });
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        if (!memberEmail.trim()) return;
        setMemberLoading(true);
        setMemberError('');
        setMemberSuccess('');
        try {
            const res = await addMember(id, memberEmail.trim());
            setGroup((prev) => ({ ...prev, members: res.data.data }));
            setMemberSuccess('Member added successfully!');
            setMemberEmail('');
        } catch (err) {
            setMemberError(err?.response?.data?.error || 'Failed to add member.');
        } finally {
            setMemberLoading(false);
        }
    };

    if (loading) return <><Navbar /><LoadingSpinner fullPage /></>;

    const members = group?.members ?? [];

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">

                {/* Back + Header */}
                <div className="mb-6 animate-slide-up">
                    <button onClick={() => navigate('/dashboard')} className="btn-ghost mb-4 pl-0 text-slate-500 hover:text-slate-300">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                        </svg>
                        Back to groups
                    </button>

                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-white">{group?.name}</h1>
                            {group?.description && (
                                <p className="text-sm text-slate-500 mt-1">{group.description}</p>
                            )}
                            <div className="flex items-center gap-2 mt-2">
                                <span className="badge bg-white/[0.06] text-slate-400">
                                    {members.length} {members.length === 1 ? 'member' : 'members'}
                                </span>
                                <span className="badge bg-white/[0.06] text-slate-400">
                                    {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
                                </span>
                            </div>
                        </div>
                        <button
                            id="open-add-expense"
                            onClick={() => setShowAdd(true)}
                            className="btn-primary flex-shrink-0"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Add Expense
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6 animate-slide-up">
                    {TABS.map((t) => (
                        <button
                            key={t}
                            id={`tab-${t.toLowerCase()}`}
                            onClick={() => setTab(t)}
                            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${tab === t
                                ? 'bg-brand-600 text-white shadow-brand'
                                : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Panel */}
                <div className="glass-card p-4 animate-fade-in">

                    {/* ── Expenses tab ── */}
                    {tab === 'Expenses' && (
                        expenses.length === 0 ? (
                            <EmptyState
                                icon={
                                    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                                    </svg>
                                }
                                title="No expenses yet"
                                description="Add the first expense to start splitting costs."
                                action={
                                    <button onClick={() => setShowAdd(true)} className="btn-primary">
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                        Add first expense
                                    </button>
                                }
                            />
                        ) : (
                            <div className="divide-y divide-white/[0.04]">
                                {expenses.map((exp) => (
                                    <ExpenseItem
                                        key={exp.id}
                                        expense={exp}
                                        currentUserId={user?.id}
                                        onDeleted={handleExpenseDeleted}
                                    />
                                ))}
                            </div>
                        )
                    )}

                    {/* ── Balances tab ── */}
                    {tab === 'Balances' && (
                        <div className="p-2">
                            <BalanceCard
                                transactions={balances.transactions}
                                currentUserId={user?.id}
                                members={members}
                            />
                        </div>
                    )}

                    {/* ── Members tab ── */}
                    {tab === 'Members' && (
                        <div>
                            {/* Existing members */}
                            <div className="divide-y divide-white/[0.04] mb-4">
                                {members.map((m) => (
                                    <div key={m.id} className="flex items-center gap-3 py-3 px-2">
                                        <Avatar name={m.name} size="md" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-200 truncate">{m.name}</p>
                                            <p className="text-xs text-slate-500 truncate">{m.email}</p>
                                        </div>
                                        {m.id === user?.id && (
                                            <span className="badge bg-brand-500/10 text-brand-400">You</span>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Add member form */}
                            <div className="border-t border-white/[0.06] pt-4 mt-2">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Invite by email</p>
                                <form onSubmit={handleAddMember} className="flex gap-2">
                                    <input
                                        id="add-member-email"
                                        type="email"
                                        placeholder="friend@example.com"
                                        className="form-input flex-1"
                                        value={memberEmail}
                                        onChange={(e) => { setMemberEmail(e.target.value); setMemberError(''); setMemberSuccess(''); }}
                                    />
                                    <button id="add-member-submit" type="submit" className="btn-primary flex-shrink-0" disabled={memberLoading}>
                                        {memberLoading
                                            ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                            : 'Add'}
                                    </button>
                                </form>
                                {memberError && <p className="mt-2 text-xs text-danger-400">{memberError}</p>}
                                {memberSuccess && <p className="mt-2 text-xs text-success-400">{memberSuccess}</p>}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <AddExpenseModal
                isOpen={showAdd}
                onClose={() => setShowAdd(false)}
                groupId={id}
                members={members}
                onCreated={handleExpenseCreated}
            />
        </div>
    );
}
