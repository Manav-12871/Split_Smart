const GRADIENTS = [
    'from-brand-500 to-violet-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-pink-500',
    'from-sky-500 to-blue-500',
    'from-fuchsia-500 to-purple-500',
];

function getGradient(name = '') {
    const code = name.charCodeAt(0) || 0;
    return GRADIENTS[code % GRADIENTS.length];
}

function getInitials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
}

const SIZE_CLASSES = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
};

export default function Avatar({ name = '', size = 'md', className = '' }) {
    return (
        <div
            className={`
        inline-flex items-center justify-center rounded-full font-bold text-white flex-shrink-0
        bg-gradient-to-br ${getGradient(name)} ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${className}
      `}
        >
            {getInitials(name) || '?'}
        </div>
    );
}
