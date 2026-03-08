export default function LoadingSpinner({ fullPage = false, size = 'md' }) {
    const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

    const spinner = (
        <div
            className={`${sizeMap[size] ?? sizeMap.md} rounded-full border-2 border-white/10 border-t-brand-400 animate-spin`}
        />
    );

    if (fullPage) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-surface-900/80 backdrop-blur-sm z-50">
                {spinner}
            </div>
        );
    }

    return <div className="flex items-center justify-center p-8">{spinner}</div>;
}
