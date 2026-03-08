import { useState } from 'react';
import Avatar from './Avatar';
import { deleteExpense } from '../api/expenses';

export default function ExpenseItem({ expense, currentUserId, onDeleted }) {
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${expense.description}"?`)) return;
        setDeleting(true);
        try {
            await deleteExpense(expense.id);
            onDeleted(expense.id);
        } catch {
            alert('Failed to delete expense. Please try again.');
            setDeleting(false);
        }
    };

    const formattedDate = new Date(expense.date).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric',
    });

    const isOwner = expense.paid_by === currentUserId;

    return (
        <div className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/[0.03] transition-colors duration-200 group animate-slide-up">
            {/* Icon */}
            <div className="w-9 h-9 rounded-xl bg-success-500/10 border border-success-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-success-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
            </div>

            {/* Main info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate">{expense.description}</p>
                <div className="flex items-center gap-2 mt-0.5">
                    <Avatar name={expense.paid_by_name} size="sm" className="!w-4 !h-4 text-[9px]" />
                    <span className="text-xs text-slate-500">
                        Paid by <span className="text-slate-400">{expense.paid_by_name}</span>
                    </span>
                    <span className="text-slate-700">·</span>
                    <span className="text-xs text-slate-600">{formattedDate}</span>
                </div>
            </div>

            {/* Amount */}
            <div className="flex flex-col items-end flex-shrink-0">
                <span className="text-base font-bold text-slate-200">
                    ₹{parseFloat(expense.amount).toFixed(2)}
                </span>
                {isOwner && (
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg text-slate-600 hover:text-danger-400 hover:bg-danger-500/10 transition-all duration-200"
                        title="Delete expense"
                    >
                        {deleting ? (
                            <div className="w-3.5 h-3.5 rounded-full border border-slate-600 border-t-transparent animate-spin" />
                        ) : (
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}
