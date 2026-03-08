import Avatar from './Avatar';

export default function BalanceCard({ transactions, currentUserId, members }) {
    // Build name lookup
    const nameMap = {};
    if (members) {
        members.forEach((m) => { nameMap[m.id] = m.name; });
    }

    if (!transactions || transactions.length === 0) {
        return (
            <div className="text-center py-10">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-success-500/10 border border-success-500/20 flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-success-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                </div>
                <p className="text-sm font-semibold text-slate-300">All settled up!</p>
                <p className="text-xs text-slate-600 mt-1">No outstanding balances in this group.</p>
            </div>
        );
    }

    return (
        <div className="space-y-2 animate-slide-up">
            {transactions.map((txn, i) => {
                const fromId = typeof txn.from === 'object' ? txn.from.id : txn.from;
                const toId = typeof txn.to === 'object' ? txn.to.id : txn.to;

                const isCurrentUserOwing = fromId === currentUserId;
                const isCurrentUserReceiving = toId === currentUserId;

                const fromName = txn.from?.name || nameMap[fromId] || `User #${fromId}`;
                const toName = txn.to?.name || nameMap[toId] || `User #${toId}`;

                let pill = 'bg-white/[0.04] text-slate-400 border-white/[0.06]';
                let amountClass = 'text-slate-300';
                let label = null;

                if (isCurrentUserOwing) {
                    pill = 'bg-danger-500/10 border-danger-500/20 text-danger-400';
                    amountClass = 'text-danger-400';
                    label = <span className="badge bg-danger-500/10 text-danger-400">You owe</span>;
                } else if (isCurrentUserReceiving) {
                    pill = 'bg-success-500/10 border-success-500/20 text-success-400';
                    amountClass = 'text-success-400';
                    label = <span className="badge bg-success-500/10 text-success-400">You receive</span>;
                }

                return (
                    <div
                        key={i}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 ${pill}`}
                    >
                        {/* From */}
                        <div className="flex items-center gap-2 min-w-0">
                            <Avatar name={fromName} size="sm" />
                            <span className="text-sm font-medium text-slate-200 truncate max-w-[80px]">{fromName}</span>
                        </div>

                        {/* Arrow */}
                        <div className="flex-1 flex items-center justify-center gap-1">
                            <div className="h-px flex-1 bg-white/[0.06]" />
                            <svg className="w-4 h-4 text-slate-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                            <div className="h-px flex-1 bg-white/[0.06]" />
                        </div>

                        {/* To */}
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium text-slate-200 truncate max-w-[80px]">{toName}</span>
                            <Avatar name={toName} size="sm" />
                        </div>

                        {/* Amount + label */}
                        <div className="flex flex-col items-end ml-2 flex-shrink-0">
                            <span className={`text-sm font-bold ${amountClass}`}>
                                ₹{parseFloat(txn.amount).toFixed(2)}
                            </span>
                            {label && <div className="mt-0.5">{label}</div>}

                            {/* UPI Payment Button for Owing */}
                            {isCurrentUserOwing && (
                                <div className="mt-2.5 flex flex-col items-end gap-1.5">
                                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Settle Balance</span>
                                    {txn.to?.upi_id ? (
                                        <button
                                            onClick={async () => {
                                                try {
                                                    // Create order on our backend
                                                    const res = await fetch('/api/payments/create-order', {
                                                        method: 'POST',
                                                        headers: {
                                                            'Content-Type': 'application/json',
                                                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                                                        },
                                                        body: JSON.stringify({ amount: parseFloat(txn.amount) })
                                                    });

                                                    const data = await res.json();
                                                    if (!data.success) throw new Error(data.error);

                                                    // Open Razorpay Checkout modal
                                                    const options = {
                                                        key: data.data.key_id,
                                                        amount: data.data.amount,
                                                        currency: data.data.currency,
                                                        name: 'SplitSmart',
                                                        description: `Settlement to ${toName}`,
                                                        order_id: data.data.id,
                                                        prefill: {
                                                            name: nameMap[currentUserId] || '',
                                                        },
                                                        theme: {
                                                            color: '#6366f1' // brand-500
                                                        },
                                                        handler: function (response) {
                                                            alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`);
                                                        }
                                                    };

                                                    const rzp = new window.Razorpay(options);
                                                    rzp.on('payment.failed', function (response) {
                                                        alert(`Payment failed: ${response.error.description}`);
                                                    });
                                                    rzp.open();

                                                } catch (err) {
                                                    console.error(err);
                                                    alert(err.message || "Error initializing payment gateway.");
                                                }
                                            }}
                                            className="px-4 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 transition-all text-xs font-bold flex items-center gap-1.5"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                            Pay Now
                                        </button>
                                    ) : (
                                        <span className="text-[10px] text-slate-500 italic bg-white/5 px-2 py-1 rounded">
                                            Recipient hasn't added UPI ID
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
