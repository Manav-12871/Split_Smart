import { useNavigate } from 'react-router-dom';

export default function GroupCard({ group }) {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(`/groups/${group.id}`)}
            className="glass-card p-5 text-left w-full group cursor-pointer hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1"
        >
            {/* Icon + Name row */}
            <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 border border-brand-500/20 flex items-center justify-center group-hover:from-brand-500/30 group-hover:to-violet-500/30 transition-all duration-300">
                    <svg className="w-5 h-5 text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                    </svg>
                </div>
                <svg className="w-4 h-4 text-slate-600 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
            </div>

            {/* Group name */}
            <h3 className="font-bold text-white text-base mb-1 group-hover:text-brand-300 transition-colors duration-200 truncate">
                {group.name}
            </h3>

            {/* Description */}
            {group.description && (
                <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed">
                    {group.description}
                </p>
            )}

            {/* Footer */}
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/[0.05]">
                <span className="badge bg-white/[0.06] text-slate-400">
                    <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                    </svg>
                    {group.member_count} {group.member_count === 1 ? 'member' : 'members'}
                </span>
            </div>
        </button>
    );
}
