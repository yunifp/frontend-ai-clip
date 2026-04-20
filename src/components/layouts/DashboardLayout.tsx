/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
    LayoutDashboard,
    Users,
    Settings,
    Package,
    History,
    Menu,
    LogOut,
    Headset,
    ShieldCheck,
    CreditCard,
    UserCircle,
    ChevronDown,
    Bell,
    Wand2, // Icon untuk Generate Klip
    Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardLayout() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // --- MENU CONFIG DENGAN SECTION LAYANAN ---
    const menuConfig = {
        CUSTOMER: [
            { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
            { type: 'label', name: 'Layanan' },
            { name: 'Generate Klip Video', path: '/clipper/generate', icon: Wand2 },
            { name: 'Riwayat Klip Video', path: '/clipper/library', icon: Layers },
            { type: 'label', name: 'Akun' },
            { name: 'Riwayat Order', path: '/history', icon: History },
            { name: 'Topup Saldo', path: '/billing', icon: CreditCard },
        ],
        CUSTOMER_SERVICE: [
            { name: 'Dashboard', path: '/cs/dashboard', icon: Headset },
            { type: 'label', name: 'Layanan' },
            { name: 'Generate Klip Video', path: '/clipper/generate', icon: Wand2 },
            { name: 'Riwayat Klip Video', path: '/clipper/library', icon: Layers },
            { type: 'label', name: 'Manajemen' },
            { name: 'Tiket Masuk', path: '/cs/tickets', icon: History },
            { name: 'Data Customer', path: '/cs/users', icon: Users },
        ],
        ADMIN: [
            { name: 'Dashboard', path: '/admin/dashboard', icon: ShieldCheck },
            { type: 'label', name: 'Layanan' },
            { name: 'Generate Klip Video', path: '/clipper/generate', icon: Wand2 },
            { name: 'Riwayat Klip Video', path: '/clipper/library', icon: Layers },
            { type: 'label', name: 'Sistem' },
            { name: 'Kelola Layanan', path: '/admin/services', icon: Package },
            { name: 'Semua Transaksi', path: '/admin/transactions', icon: CreditCard },
            { name: 'Pengaturan App', path: '/admin/settings', icon: Settings },
        ],
        SUPERADMIN: [
            { name: 'Dashboard', path: '/admin/dashboard', icon: ShieldCheck },
            { type: 'label', name: 'Layanan' },
            { name: 'Generate Klip Video', path: '/clipper/generate', icon: Wand2 },
            { name: 'Riwayat Klip Video', path: '/clipper/library', icon: Layers },
            { type: 'label', name: 'Kontrol Penuh' },
            { name: 'Kelola User', path: '/superadmin/users', icon: Users },
            { name: 'System Logs', path: '/superadmin/logs', icon: Settings },
        ]
    };

    const currentMenu = menuConfig[user?.role as keyof typeof menuConfig] || menuConfig.CUSTOMER;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen bg-[#F8FAFC]">
            {/* --- OVERLAY MOBILE --- */}
            {isMobileOpen && (
                <div className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
            )}

            {/* --- SIDEBAR --- */}
            <aside className={cn(
                "fixed lg:sticky top-0 left-0 z-50 h-screen bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out flex flex-col border-r border-slate-800",
                isCollapsed ? "w-[80px]" : "w-[260px]",
                isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                <div className="h-20 flex items-center px-6 border-b border-slate-800/50">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20 shrink-0">
                            <Layers size={20} className="text-white" />
                        </div>
                        {!isCollapsed && <span className="font-bold text-xl text-white tracking-tight">Clipper<span className="text-blue-500">OS</span></span>}
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                    {currentMenu.map((item, idx) => {
                        if (item.type === 'label') {
                            return !isCollapsed ? (
                                <div key={idx} className="px-3 pt-4 pb-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                    {item.name}
                                </div>
                            ) : (
                                <div key={idx} className="h-px bg-slate-800 my-4 mx-2" />
                            );
                        }

                        const path = item.path || '#';
                        const isActive = location.pathname === path;
                        const Icon = item.icon as any;

                        return (
                            <Link
                                key={path} // Gunakan path sebagai key
                                to={path}   // Gunakan variabel path yang sudah dipastikan string
                                className={cn(
                                    "flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative",
                                    isActive ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "hover:bg-slate-800/50 hover:text-white"
                                )}
                            >
                                <Icon size={20} className={cn("shrink-0", isActive ? "" : "text-slate-400 group-hover:text-white")} />
                                {!isCollapsed && <span className="ml-3 font-medium text-[15px]">{item.name}</span>}
                                {isCollapsed && (
                                    <div className="absolute left-full ml-4 px-2 py-1.5 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-slate-700">
                                        {item.name}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {!isCollapsed && (
                    <div className="p-6 border-t border-slate-800/50">
                        <div className="bg-slate-800/40 rounded-2xl p-4 border border-slate-700/30">
                            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Dignity Dev</p>
                            <p className="text-[10px] text-slate-400 mt-1">v2.1.0-stable</p>
                        </div>
                    </div>
                )}
            </aside>

            {/* --- CONTENT AREA --- */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => window.innerWidth < 1024 ? setIsMobileOpen(true) : setIsCollapsed(!isCollapsed)}
                            className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors"
                        >
                            <Menu size={22} />
                        </button>
                        <nav className="hidden md:flex items-center text-sm font-medium text-slate-400">
                            <span className="text-slate-800 capitalize font-semibold">
                                {location.pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
                            </span>
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>

                        <div className="relative" ref={dropdownRef}>
                            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 p-1.5 pl-3 hover:bg-slate-100 rounded-2xl transition-all group">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-slate-900 leading-tight">{user?.fullName}</p>
                                    <p className="text-[11px] text-blue-600 font-bold uppercase tracking-wide">{user?.role?.replace('_', ' ')}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-200 flex items-center justify-center text-white font-bold overflow-hidden">
                                    {user?.fullName?.charAt(0).toUpperCase()}
                                </div>
                                <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-200", isProfileOpen && "rotate-180")} />
                            </button>

                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-4 py-3 border-b border-slate-50">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Signed in as</p>
                                        <p className="text-sm font-semibold text-slate-900 truncate">{user?.email}</p>
                                    </div>
                                    <div className="p-2">
                                        <button className="flex items-center w-full px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
                                            <UserCircle size={18} className="mr-3 text-slate-400" /> Profile Settings
                                        </button>
                                        <button className="flex items-center w-full px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
                                            <Settings size={18} className="mr-3 text-slate-400" /> Account Preferences
                                        </button>
                                    </div>
                                    <div className="p-2 border-t border-slate-50 mt-1">
                                        <button onClick={handleLogout} className="flex items-center w-full px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition-colors font-medium">
                                            <LogOut size={18} className="mr-3" /> Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="p-8 flex-1">
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 h-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}