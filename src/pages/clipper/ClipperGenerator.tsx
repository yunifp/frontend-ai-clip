/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Wand2, Clock, Layers, Loader2, Coins, CheckCircle, ArrowRight } from 'lucide-react';
import { api } from '@/lib/axios';
import { toast } from 'react-hot-toast';

export default function ClipperGenerator() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [serviceInfo, setServiceInfo] = useState<any>(null);

    const [formData, setFormData] = useState({
        youtubeUrl: '',
        numClips: 3,
        avgDuration: 60
    });

    useEffect(() => {
        const fetchServicePrice = async () => {
            try {
                const res = await api.get('/services/detail/VIDEO_CLIPPER_GENERATOR');
                setServiceInfo(res.data.data);
            } catch (error) { console.error(error); }
        };
        fetchServicePrice();
    }, []);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/clipper/generate', formData);
            toast.success(res.data.message);
            setIsSuccess(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Gagal generate klip");
        } finally {
            setLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="max-w-2xl mx-auto py-20 text-center animate-in zoom-in duration-500">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={40} />
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-4">Permintaan Sedang Diproses!</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    AI kami sedang bekerja memproses video Anda di latar belakang (Termasuk generate Auto-Subtitle jika diperlukan).<br/> 
                    Anda dapat memantau statusnya di halaman <strong>Riwayat Klip Video</strong>.
                </p>
                <div className="flex justify-center gap-4">
                    <button onClick={() => setIsSuccess(false)} className="px-8 py-4 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-2xl font-bold transition-all">
                        Buat Baru Lagi
                    </button>
                    <button onClick={() => navigate('/clipper/library')} className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 flex items-center gap-2 hover:bg-blue-700 transition-all">
                        Cek Riwayat <ArrowRight size={18}/>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-black text-slate-900 mb-4 italic">Turn Long Videos into <span className="text-blue-600">Viral Clips</span></h1>
                <p className="text-slate-500 text-lg">Cukup tempel link YouTube, biarkan Maia AI bekerja untuk Anda.</p>
            </div>

            <form onSubmit={handleGenerate} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-2xl shadow-blue-100">
                <div className="space-y-8">
                    <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 ml-2 uppercase tracking-widest">Link Sumber Video</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                <Video size={24} />
                            </div>
                            <input
                                required type="url" placeholder="https://www.youtube.com/watch?v=..."
                                className="w-full pl-16 pr-6 py-6 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-[24px] outline-none font-medium transition-all text-lg shadow-inner"
                                value={formData.youtubeUrl} onChange={e => setFormData({ ...formData, youtubeUrl: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-2 uppercase tracking-widest flex items-center gap-2"><Layers size={16} /> Jumlah Klip</label>
                            <input type="range" min="1" max="10" className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600" value={formData.numClips} onChange={e => setFormData({ ...formData, numClips: parseInt(e.target.value) })} />
                            <p className="text-right font-bold text-blue-600">{formData.numClips} Klip Rekomendasi</p>
                        </div>
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-2 uppercase tracking-widest flex items-center gap-2"><Clock size={16} /> Rata-rata Durasi</label>
                            <select className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold" value={formData.avgDuration} onChange={e => setFormData({ ...formData, avgDuration: parseInt(e.target.value) })}>
                                <option value={30}>30 Detik (Shorts/TikTok)</option>
                                <option value={60}>60 Detik (Standard)</option>
                                <option value={120}>2 Menit (Deep Dive)</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-blue-700">
                            <Coins size={20} className="animate-pulse" />
                            <span className="text-sm font-bold">Biaya Estimasi Layanan</span>
                        </div>
                        <div className="text-lg font-black text-blue-600">{serviceInfo ? `${serviceInfo.tokenPrice} Token` : 'Memuat...'}</div>
                    </div>

                    <button disabled={loading || !serviceInfo} className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-[28px] font-black text-xl shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50">
                        {loading ? <Loader2 className="animate-spin" /> : <Wand2 />}
                        {loading ? "MEMULAI PROSES AI..." : "GENERATE VIRAL CLIPS"}
                    </button>
                    <p className="text-center text-xs text-slate-400 font-medium">*Aksi ini akan memotong <span className="font-bold text-slate-600">{serviceInfo?.tokenPrice || '...'} Token</span> setelah proses selesai.</p>
                </div>
            </form>
        </div>
    );
}