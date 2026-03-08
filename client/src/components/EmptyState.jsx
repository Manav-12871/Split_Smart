export default function EmptyState({ icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-in">
            {icon && (
                <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-5 text-slate-500">
                    {icon}
                </div>
            )}
            <h3 className="text-base font-semibold text-slate-200 mb-2">{title}</h3>
            {description && (
                <p className="text-sm text-slate-500 max-w-xs mb-6">{description}</p>
            )}
            {action}
        </div>
    );
}
