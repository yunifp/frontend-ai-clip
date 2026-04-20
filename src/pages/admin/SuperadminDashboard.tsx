/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Users, DollarSign, Activity, AlertCircle, Database, RefreshCcw } from 'lucide-react';
import { api } from '@/lib/axios';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function SuperadminDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // UI State
    const [filterMode, setFilterMode] = useState<'range' | 'year'>('range');

    // Filter Values
    const [filters, setFilters] = useState({
        from: format(new Date(), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd'),
        year: new Date().getFullYear().toString()
    });

    const fetchStats = async () => {
        setLoading(true);
        try {
            let query = '';
            if (filterMode === 'range') {
                query = `from=${filters.from}&to=${filters.to}`;
            } else {
                query = `year=${filters.year}`;
            }

            const res = await api.get(`/admin/dashboard-stats?${query}`);
            setData(res.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [filters.from, filters.to, filters.year, filterMode]);

    const resetToToday = () => {
        setFilterMode('range');
        setFilters({
            ...filters,
            from: format(new Date(), 'yyyy-MM-dd'),
            to: format(new Date(), 'yyyy-MM-dd')
        });
    };

    const cards = [
        { name: 'Total Pengguna', value: data?.stats.totalUsers || 0, sub: `+${data?.stats.newUsers} baru`, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { name: 'Pendapatan', value: `Rp ${(data?.stats.revenue || 0).toLocaleString('id-ID')}`, sub: 'Topup Berhasil', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { name: 'Total Order', value: data?.stats.totalOrders || 0, sub: 'Layanan Digunakan', icon: Activity, color: 'text-violet-600', bg: 'bg-violet-50' },
        { name: 'Tiket Open', value: data?.stats.activeTickets || 0, sub: 'Butuh Respon', icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* --- HEADER & ADVANCED FILTER --- */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Ringkasan Sistem</h1>
                    <p className="text-slate-500 text-sm">Data berdasarkan: <span className="font-bold text-blue-600">
                        {filterMode === 'year' ? `Tahun ${filters.year}` :
                            filters.from === filters.to ? 'Hari Ini' : `${filters.from} s/d ${filters.to}`}
                    </span></p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Switcher Mode */}
                    <div className="bg-slate-100 p-1 rounded-xl flex">
                        <button
                            onClick={() => setFilterMode('range')}
                            className={cn("px-4 py-1.5 text-xs font-bold rounded-lg transition-all", filterMode === 'range' ? "bg-white shadow-sm text-blue-600" : "text-slate-500")}
                        >Rentang</button>
                        <button
                            onClick={() => setFilterMode('year')}
                            className={cn("px-4 py-1.5 text-xs font-bold rounded-lg transition-all", filterMode === 'year' ? "bg-white shadow-sm text-blue-600" : "text-slate-500")}
                        >Tahunan</button>
                    </div>

                    {/* Input Control */}
                    <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                        {filterMode === 'range' ? (
                            <div className="flex items-center gap-2">
                                <input
                                    type="date"
                                    className="text-xs font-bold bg-transparent border-none focus:ring-0"
                                    value={filters.from}
                                    onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                                />
                                <span className="text-slate-300">s/d</span>
                                <input
                                    type="date"
                                    className="text-xs font-bold bg-transparent border-none focus:ring-0"
                                    value={filters.to}
                                    onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                                />
                            </div>
                        ) : (
                            <select
                                className="text-xs font-bold bg-transparent border-none focus:ring-0 min-w-[100px]"
                                value={filters.year}
                                onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                            >
                                <option value="2026">2026</option>
                                <option value="2025">2025</option>
                                <option value="2024">2024</option>
                            </select>
                        )}
                    </div>

                    <button
                        onClick={resetToToday}
                        className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        title="Reset ke Hari Ini"
                    >
                        <RefreshCcw size={18} />
                    </button>
                </div>
            </div>

            {/* --- STATS GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, index) => (
                    <div key={index} className={cn(
                        "bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm transition-all",
                        loading && "opacity-50 grayscale"
                    )}>
                        <div className={`w-12 h-12 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center mb-4`}>
                            <card.icon size={24} />
                        </div>
                        <p className="text-sm text-slate-500 font-medium">{card.name}</p>
                        <h3 className="text-2xl font-bold text-slate-900 mt-1">{card.value}</h3>
                        <p className="text-[11px] text-slate-400 mt-2 font-semibold uppercase tracking-wider">{card.sub}</p>
                    </div>
                ))}
            </div>

            {/* --- AUDIT LOGS --- */}
            <div className={cn("bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden", loading && "opacity-50")}>
                <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Database size={18} className="text-blue-500" />
                        Audit Log Aktivitas
                    </h3>
                    <span className="text-[10px] bg-blue-100 text-blue-600 px-3 py-1 rounded-full font-bold uppercase tracking-wider">Terbaru</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/80 text-slate-400 text-[10px] uppercase tracking-[0.15em]">
                            <tr>
                                <th className="px-8 py-4">Pelaksana</th>
                                <th className="px-8 py-4">Aksi / Command</th>
                                <th className="px-8 py-4 text-right">Waktu Kejadian</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {data?.recentLogs.map((log: any) => (
                                <tr key={log.id} className="hover:bg-blue-50/30 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                                {log.performedBy?.fullName.charAt(0) || 'S'}
                                            </div>
                                            <span className="text-sm font-bold text-slate-700">{log.performedBy?.fullName || 'System'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-sm text-slate-600">
                                        <span className="font-mono bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200 text-xs">
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right text-xs font-medium text-slate-400">
                                        {format(new Date(log.createdAt), 'dd MMMM yyyy HH:mm', { locale: id })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}