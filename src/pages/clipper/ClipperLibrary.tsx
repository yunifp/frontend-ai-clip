/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/axios';
import { Clock, Video, Loader2, Cpu, PlayCircle, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ClipperLibrary() {
    const [videos, setVideos] = useState<any[]>([]);
    const [activeOrders, setActiveOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchVideos();
        // Polling setiap 10 detik untuk update status otomatis
        const interval = setInterval(fetchVideos, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchVideos = async () => {
        try {
            const res = await api.get('/clipper/my-videos');
            setVideos(res.data.data.processedVideos);
            setActiveOrders(res.data.data.activeOrders);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // FUNGSI SAKTI: Menghasilkan Thumbnail langsung dari YouTube jika di DB kosong
    const getThumbnailUrl = (video: any) => {
        if (video.thumbnailUrl) return video.thumbnailUrl;
        if (video.youtubeId) return `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
        return 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1000&auto=format&fit=crop'; // Fallback aman
    };

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-blue-600" size={48} />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Memuat Library...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-20">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">
                        Riwayat <span className="text-blue-600">Klip</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Pantau proses AI dan edit video yang sudah selesai dianalisis.</p>
                </div>
                <button
                    onClick={() => navigate('/clipper/generate')}
                    className="px-6 py-3 bg-slate-900 hover:bg-blue-600 text-white rounded-2xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                    <Video size={18} /> Buat Klip Baru
                </button>
            </div>

            {/* PROCESSING ORDERS (Skeleton/Active State) */}
            {activeOrders.length > 0 && (
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Cpu size={14} className="text-blue-600 animate-pulse" />
                        </div>
                        <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">Sedang Diproses AI</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {activeOrders.map(order => (
                            <div key={order.orderId} className="bg-white border-2 border-blue-100 rounded-[2rem] p-6 flex flex-col items-center justify-center text-center shadow-sm min-h-[220px] relative overflow-hidden group">
                                <div className="absolute inset-0 bg-blue-50/50 -z-10 group-hover:bg-blue-100/50 transition-colors"></div>
                                <Loader2 className="animate-spin text-blue-500 mb-4" size={36} />
                                <p className="font-bold text-slate-800 text-xs line-clamp-2 px-4 leading-relaxed mb-2">
                                    {order.resultUrl}
                                </p>
                                <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                                    Menganalisis Transkrip...
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* COMPLETED VIDEOS GRID */}
            {videos.length === 0 && activeOrders.length === 0 ? (
                <div className="bg-white py-20 rounded-[3rem] text-center border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                        <Video size={40} className="text-slate-300" />
                    </div>
                    <h3 className="text-xl font-black text-slate-700 mb-2">Belum ada video.</h3>
                    <p className="text-slate-400 font-medium max-w-md mb-8">Klip yang sudah Anda generate menggunakan AI Maia akan muncul di sini.</p>
                    <button
                        onClick={() => navigate('/clipper/generate')}
                        className="px-8 py-4 bg-blue-600 text-white font-black uppercase text-xs tracking-[0.2em] rounded-full shadow-xl shadow-blue-200 hover:scale-105 transition-transform"
                    >
                        Mulai Generate Klip
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {videos.length > 0 && (
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                <Video size={14} className="text-emerald-600" />
                            </div>
                            <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">Library Video Anda</h3>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {videos.map((video) => (
                            <div key={video.id} className="bg-white rounded-[2rem] overflow-hidden border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 group flex flex-col">

                                {/* Thumbnail Area */}
                                <div className="aspect-video relative overflow-hidden bg-slate-100">
                                    <img
                                        src={getThumbnailUrl(video)}
                                        alt={video.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />

                                    {/* Overlay Actions */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                        <button
                                            onClick={() => navigate('/clipper/editor', { state: { clips: video.clips, youtubeId: video.youtubeId } })}
                                            className="bg-blue-600 text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-2xl hover:bg-blue-500 hover:scale-105 transition-all"
                                        >
                                            <PlayCircle size={16} /> Buka Editor
                                        </button>
                                    </div>

                                    {/* Duration Badge */}
                                    <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-md font-bold tracking-wider">
                                        {formatDuration(video.duration)}
                                    </div>

                                    {/* YouTube Icon */}
                                    <a
                                        href={video.youtubeUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="absolute top-3 right-3 w-8 h-8 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-red-600 hover:text-white transition-colors z-10"
                                    >
                                        <Video size={14} />
                                    </a>
                                </div>

                                {/* Content Info */}
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug mb-4 flex-1">
                                        {video.title}
                                    </h3>

                                    <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Clock size={12} />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                                {format(new Date(video.createdAt), 'dd MMM yyyy', { locale: id })}
                                            </span>
                                        </div>
                                        <div
                                            onClick={() => navigate('/clipper/editor', { state: { clips: video.clips, youtubeId: video.youtubeId } })}
                                            className="flex items-center gap-1 cursor-pointer group/btn"
                                        >
                                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest group-hover/btn:bg-blue-600 group-hover/btn:text-white transition-colors">
                                                {video.clips?.length} Klip
                                            </span>
                                            <ChevronRight size={16} className="text-slate-300 group-hover/btn:text-blue-600 transition-colors" />
                                        </div>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}