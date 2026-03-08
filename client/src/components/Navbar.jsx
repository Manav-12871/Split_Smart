import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import ProfileModal from './ProfileModal';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };

    return (
        <>
            <nav
                className="sticky top-0 z-40 w-full px-4"
                style={{
                    background: 'rgba(10,10,15,0.85)',
                    backdropFilter: 'blur(16px)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
            >
                <div className="max-w-6xl mx-auto flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-gradient-to-br from-brand-500 to-violet-500 shadow-brand group-hover:shadow-lg transition-shadow duration-300">
                            <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                            </svg>
                        </div>
                        <span className="font-extrabold text-white tracking-tight">
                            Split<span className="text-brand-400">Smart</span>
                        </span>
                    </Link>

                    {/* Right side */}
                    {user && (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsProfileOpen(true)}
                                className="hidden sm:flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
                            >
                                <Avatar name={user.name} size="sm" />
                                <span className="text-sm font-medium text-slate-200">{user.name}</span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className="btn-ghost text-slate-400"
                                title="Logout"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </nav>
            {user && (
                <ProfileModal
                    isOpen={isProfileOpen}
                    onClose={() => setIsProfileOpen(false)}
                />
            )}
        </>
    );
}
