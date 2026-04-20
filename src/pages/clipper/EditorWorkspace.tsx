/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Download, Smartphone, Monitor, Palette,
    Hash, Loader2, Coins, RefreshCcw,
    ChevronLeft, Image as ImageIcon,
    Type as FontIcon,
    Sparkles, Upload, Clock, Wand2, TypeOutline
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/lib/axios';
import { toast } from 'react-hot-toast';

export default function ClipperEditor() {
    const location = useLocation();
    const navigate = useNavigate();

    // 1. DATA STATE
    const [localClips, setLocalClips] = useState<any[]>(location.state?.clips || []);
    const [activeClipIndex, setActiveClipIndex] = useState(0);
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadService, setDownloadService] = useState<any>(null);

    // LIVE SUBTITLE STATE
    const [editableSubtitles, setEditableSubtitles] = useState<any[]>([]);
    const [currentLiveText, setCurrentLiveText] = useState("");
    const videoRef = useRef<HTMLVideoElement>(null);

    // 2. ADVANCED STYLE STATE (Kustomisasi Super Lengkap)
    const [style, setStyle] = useState({
        ratio: '9:16' as '9:16' | '16:9',
        showSubtitle: true,
        fontFamily: 'font-sans',
        fontSize: 14,
        fontColor: '#FFD700',
        fontWeight: 'font-black',
        textCase: 'uppercase',
        textShadow: '0 4px 12px rgba(0,0,0,1)',
        position: 'bottom' as 'top' | 'middle' | 'bottom',
        watermarkType: 'text' as 'text' | 'image',
        watermarkText: 'CLIPPER.OS',
        watermarkImage: null as string | null,
        watermarkOpacity: 0.6,
        watermarkSize: 16,
        watermarkPosition: 'top-right' as 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'middle-right' | 'middle-left'
    });

    useEffect(() => {
        if (!location.state?.clips) navigate('/clipper/library');
    }, [location.state, navigate]);

    useEffect(() => {
        const fetchDownloadPrice = async () => {
            try {
                const res = await api.get('/services/detail/CLIP_DOWNLOAD');
                setDownloadService(res.data.data);
            } catch (err) { console.error(err); }
        };
        fetchDownloadPrice();
    }, []);

    const activeClip = localClips[activeClipIndex];

    // SINKRONISASI TEKS EDITABLE
    useEffect(() => {
        if (activeClip) {
            // Prioritaskan hasil editan user (editedSubtitleData), jika belum ada pakai bawaan (subtitleData)
            const currentSubs = activeClip.editedSubtitleData || activeClip.subtitleData || [];
            setEditableSubtitles(currentSubs);
        }
    }, [activeClipIndex, activeClip]);

    // --- HTML5 VIDEO LIVE SUBTITLE ENGINE ---
    const handleTimeUpdate = () => {
        if (!videoRef.current || !activeClip?.subtitleData) return;

        // Waktu video lokal (dimulai dari 0 detik)
        const videoCurrentTime = videoRef.current.currentTime;

        // Offset berdasarkan start time aslinya di YouTube
        const segmentStartTime = activeClip.start ?? activeClip.startTime ?? 0;

        // Waktu absolut (untuk dicocokkan dengan JSON transkrip)
        const absoluteTime = videoCurrentTime + segmentStartTime;

        if (Array.isArray(activeClip.subtitleData)) {
            const subs = activeClip.subtitleData;
            // Cari subtitle aktif berdasarkan waktu absolut
            const activeSub = [...subs].reverse().find((sub: any) => absoluteTime >= sub.start);

            if (activeSub) {
                // Tampilkan teks selama 3 detik sebelum hilang (bisa disesuaikan)
                if (absoluteTime <= activeSub.start + 3) {
                    setCurrentLiveText(activeSub.text);
                } else {
                    setCurrentLiveText("");
                }
            } else {
                setCurrentLiveText("");
            }
        }
    };

    // HANDLERS
    const handleSubtitleLineChange = (index: number, newText: string) => {
        const newSubs = [...editableSubtitles];
        newSubs[index] = { ...newSubs[index], text: newText };
        setEditableSubtitles(newSubs);

        // Update ke main state agar tersimpan jika pindah klip
        const updatedClips = [...localClips];
        updatedClips[activeClipIndex].editedSubtitleData = newSubs;
        setLocalClips(updatedClips);
    };

    const handleMetadataChange = (field: string, value: string) => {
        const updated = [...localClips];
        updated[activeClipIndex][field] = value;
        setLocalClips(updated);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setStyle({ ...style, watermarkImage: reader.result as string, watermarkType: 'image' });
                toast.success("Logo PNG berhasil dimuat!");
            };
            reader.readAsDataURL(file);
        }
    };

    // Mengambil URL File MP4 Lokal dari Backend
    const getLocalVideoUrl = () => {
        if (!activeClip || !activeClip.preferences?.previewUrl) return "";
        // Asumsi base URL untuk static file dari Axios configuration
        const baseUrl = api.defaults.baseURL?.replace('/api', '') || '';
        return `${baseUrl}${activeClip.preferences.previewUrl}`;
    };

    const handleDownload = async () => {
        if (!downloadService || !activeClip) return;
        setIsDownloading(true);

        try {
            const payload = {
                clipId: activeClip.id,
                preferences: style,
                title: activeClip.aiTitle,
                caption: activeClip.aiCaption,
                customSubtitleData: editableSubtitles
            };

            const res = await api.post('/clipper/download', payload);

            // 1. Tampilkan notifikasi sukses
            toast.success(`Export Berhasil! Token ${downloadService.tokenPrice} dipotong.`);

            // 2. Susun URL lengkap file dari backend
            const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:4000';
            const fileUrl = `${baseUrl}${res.data.downloadUrl}`;

            // 3. LOGIKA DOWNLOAD LANGSUNG (Tanpa Tab Baru)
            const link = document.createElement('a');
            link.href = fileUrl;

            // Nama file saat disimpan (mengambil dari bagian akhir URL)
            const fileName = res.data.downloadUrl.split('/').pop() || 'clip-video.mp4';
            link.setAttribute('download', fileName);

            // Tambahkan ke dokumen, klik, lalu hapus lagi
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (error: any) {
            console.error("Export Error:", error);
            toast.error(error.response?.data?.message || "Gagal export.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen lg:h-[calc(100vh-100px)] -m-4 lg:-m-8 overflow-hidden bg-[#F1F5F9]">

            {/* --- SIDEBAR KIRI: SEGMENT LIST --- */}
            <aside className="w-full lg:w-80 bg-white border-r border-slate-200 flex flex-col z-20 shadow-sm">
                <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h3 className="font-black text-slate-900 uppercase italic tracking-tighter flex items-center gap-2">
                            <Sparkles size={16} className="text-blue-600" /> AI Moments
                        </h3>
                    </div>
                    <button onClick={() => navigate('/clipper/library')} className="p-2 hover:bg-white rounded-xl text-slate-400 border border-transparent hover:border-slate-200 transition-all">
                        <ChevronLeft size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                    {localClips.map((clip, index) => (
                        <button
                            key={index}
                            onClick={() => setActiveClipIndex(index)}
                            className={cn(
                                "w-full p-4 rounded-2xl text-left transition-all border-2 group",
                                activeClipIndex === index
                                    ? "bg-blue-600 border-blue-600 shadow-lg text-white"
                                    : "bg-white border-slate-100 hover:border-blue-200 text-slate-500 shadow-sm"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <span className={cn("text-[10px] font-black w-7 h-7 rounded-full flex items-center justify-center shrink-0", activeClipIndex === index ? "bg-white/20" : "bg-slate-100 text-slate-400")}>
                                    {index + 1}
                                </span>
                                <div className="flex-1 overflow-hidden">
                                    <h4 className="text-xs font-bold truncate">{clip.aiTitle || 'Analysing...'}</h4>
                                    <div className="flex items-center gap-2 mt-1 opacity-80">
                                        <Clock size={10} />
                                        <p className="text-[9px] font-black uppercase">
                                            {formatTime(clip.start ?? clip.startTime ?? 0)} — {formatTime(clip.end ?? clip.endTime ?? 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </aside>

            {/* --- TENGAH: PREVIEW --- */}
            <main className="flex-1 flex flex-col p-4 lg:p-10 items-center justify-center relative bg-slate-200">
                <div className={cn(
                    "relative bg-black shadow-[0_60px_120px_-20px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-700 border-[12px] border-white rounded-[3.5rem]",
                    style.ratio === '9:16' ? "aspect-[9/16] h-[78vh] lg:h-full" : "aspect-video w-full max-w-4xl rounded-3xl"
                )}>
                    {/* HTML5 VIDEO PLAYER (LOKAL) */}
                    <video
                        ref={videoRef}
                        key={activeClip?.id || activeClipIndex}
                        src={getLocalVideoUrl()}
                        onTimeUpdate={handleTimeUpdate}
                        className={cn(
                            "absolute inset-0 w-full h-full border-0 object-cover transition-transform duration-700",
                            style.ratio === '9:16' ? "scale-[1.0]" : "scale-100" // Sesuaikan zoom vertical
                        )}
                        autoPlay
                        loop
                        controls // <- Video sekarang bisa di-pause/play dengan kontrol bawaan
                        playsInline
                    />

                    {/* LIVE VIRAL SUBTITLE OVERLAY */}
                    {style.showSubtitle && (
                        <div className={cn(
                            "absolute inset-x-0 flex flex-col z-20 pointer-events-none transition-all duration-500 items-center text-center",
                            style.ratio === '16:9' ? "px-12" : "px-8", // Landscape padding-x lebih lebar
                            // Posisi Y dinamis menyesuaikan rasio
                            style.position === 'top'
                                ? (style.ratio === '16:9' ? "top-8" : "top-16")
                                : style.position === 'middle'
                                    ? "top-1/2 -translate-y-1/2"
                                    : (style.ratio === '16:9' ? "bottom-8" : "bottom-16")
                        )}>
                            <span
                                className={cn(
                                    "leading-[1.2] transition-all duration-150 drop-shadow-[0_4px_10px_rgba(0,0,0,1)] break-words",
                                    style.fontFamily,
                                    style.fontWeight,
                                    style.textCase
                                )}
                                style={{
                                    fontSize: `${style.fontSize}px`,
                                    color: style.fontColor,
                                    textShadow: style.textShadow,
                                    // Landscape butuh max-width lebih kecil agar baris teks tersusun rapi di tengah
                                    maxWidth: style.ratio === '16:9' ? '75%' : '95%'
                                }}
                            >
                                {currentLiveText || " "}
                            </span>
                        </div>
                    )}

                    {/* WATERMARK MULTI-POSISI */}
                    <div className={cn(
                        "absolute z-20 pointer-events-none transition-all duration-300",
                        // Posisi Vertical dinamis menyesuaikan rasio
                        style.watermarkPosition.includes('top')
                            ? (style.ratio === '16:9' ? 'top-6' : 'top-10')
                            : style.watermarkPosition.includes('bottom')
                                ? (style.ratio === '16:9' ? 'bottom-6' : 'bottom-10')
                                : 'top-1/2 -translate-y-1/2',
                        // Posisi Horizontal dinamis menyesuaikan rasio
                        style.watermarkPosition.includes('right')
                            ? (style.ratio === '16:9' ? 'right-6' : 'right-10')
                            : (style.ratio === '16:9' ? 'left-6' : 'left-10')
                    )} style={{ opacity: style.watermarkOpacity }}>
                        {style.watermarkType === 'text' ? (
                            <span className="text-[10px] text-white font-black tracking-[0.3em] uppercase bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 shadow-lg">
                                {style.watermarkText}
                            </span>
                        ) : (
                            style.watermarkImage && <img src={style.watermarkImage} style={{ height: `${style.watermarkSize * 2}px` }} className="object-contain drop-shadow-lg" alt="Logo" />
                        )}
                    </div>
                </div>
            </main>

            {/* --- KANAN: EDITOR --- */}
            <aside className="w-full lg:w-[420px] bg-white border-l border-slate-200 overflow-y-auto custom-scrollbar z-30 shadow-2xl">
                <div className="p-8 space-y-10 pb-20">

                    <section className="space-y-4">
                        <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest"><Hash size={14} className="text-blue-600" /> Edit Content</div>
                        <input className="w-full text-lg font-black text-slate-900 border-b-2 border-slate-50 focus:border-blue-600 outline-none py-2 transition-all" value={activeClip?.aiTitle || ''} onChange={(e) => handleMetadataChange('aiTitle', e.target.value)} placeholder="Judul Klip..." />

                        <div className="space-y-2 mt-4">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <TypeOutline size={10} /> Edit/Koreksi Subtitle
                            </label>

                            <div className="max-h-[250px] overflow-y-auto custom-scrollbar space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                {editableSubtitles.map((sub, idx) => (
                                    <div key={idx} className="flex gap-3 items-start bg-white p-3 rounded-xl shadow-sm border border-slate-100 transition-all focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100">
                                        <div className="text-[9px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded mt-0.5 whitespace-nowrap">
                                            {formatTime(sub.start)}
                                        </div>
                                        <textarea
                                            className="w-full text-xs font-bold text-slate-800 bg-transparent border-none outline-none resize-none overflow-hidden"
                                            rows={1}
                                            value={sub.text}
                                            onChange={(e) => {
                                                e.target.style.height = 'auto'; // Auto resize tinggi textarea
                                                e.target.style.height = e.target.scrollHeight + 'px';
                                                handleSubtitleLineChange(idx, e.target.value);
                                            }}
                                        />
                                    </div>
                                ))}
                                {editableSubtitles.length === 0 && (
                                    <div className="text-center py-6">
                                        <p className="text-xs text-slate-400 font-bold">Tidak ada transkrip.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2 mt-4">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Wand2 size={10} /> AI Caption Recommend</label>
                            <textarea className="w-full text-xs font-medium text-slate-500 bg-slate-50 p-4 rounded-2xl border-none min-h-[80px] outline-none focus:ring-1 focus:ring-slate-300" value={activeClip?.aiCaption || ''} onChange={(e) => handleMetadataChange('aiCaption', e.target.value)} />
                        </div>
                    </section>

                    <div className="h-px bg-slate-100" />

                    {/* Style Panel */}
                    <section className="space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="font-black text-xs uppercase tracking-tighter flex items-center gap-2"><Palette size={18} className="text-blue-600" /> Style Editor</h3>
                            <button onClick={() => setStyle({ ...style, fontColor: '#FFD700', fontSize: 28, fontFamily: 'font-sans', fontWeight: 'font-black', textCase: 'uppercase' })} className="text-[10px] font-bold text-blue-600 hover:underline">Reset Style</button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { id: '9:16', icon: Smartphone, label: 'Vertical' },
                                { id: '16:9', icon: Monitor, label: 'Landscape' }
                            ].map((r) => (
                                <button key={r.id} onClick={() => setStyle({ ...style, ratio: r.id as any })} className={cn("py-4 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest transition-all flex flex-col items-center gap-2", style.ratio === r.id ? "bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200" : "border-slate-100 text-slate-400")}>
                                    <r.icon size={16} /> {r.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-6 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-500 uppercase flex items-center gap-2"><FontIcon size={12} /> Typography</label>
                                <select className="w-full bg-white border-slate-200 rounded-xl text-xs font-bold py-3 outline-none px-3" value={style.fontFamily} onChange={e => setStyle({ ...style, fontFamily: e.target.value })}>
                                    <option value="font-sans">Modern Sans</option>
                                    <option value="font-serif">Classic Serif</option>
                                    <option value="font-mono">Mono Tech</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Weight</label>
                                    <select className="w-full bg-white border-slate-200 rounded-xl text-xs font-bold py-3 px-3 outline-none" value={style.fontWeight} onChange={e => setStyle({ ...style, fontWeight: e.target.value })}>
                                        <option value="font-normal">Normal</option>
                                        <option value="font-bold">Bold</option>
                                        <option value="font-black">Black</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Text Case</label>
                                    <select className="w-full bg-white border-slate-200 rounded-xl text-xs font-bold py-3 px-3 outline-none" value={style.textCase} onChange={e => setStyle({ ...style, textCase: e.target.value })}>
                                        <option value="uppercase">UPPERCASE</option>
                                        <option value="lowercase">lowercase</option>
                                        <option value="normal-case">Normal</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Font Color</label>
                                    <input type="color" className="w-full h-10 border-none bg-transparent cursor-pointer" value={style.fontColor} onChange={e => setStyle({ ...style, fontColor: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Size: {style.fontSize}px</label>
                                    <input type="range" min="12" max="60" className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" value={style.fontSize} onChange={e => setStyle({ ...style, fontSize: parseInt(e.target.value) })} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Subtitle Position</label>
                                <div className="flex gap-2">
                                    {[
                                        { id: 'top', label: 'Atas' },
                                        { id: 'middle', label: 'Tengah' },
                                        { id: 'bottom', label: 'Bawah' }
                                    ].map(p => (
                                        <button key={p.id} onClick={() => setStyle({ ...style, position: p.id as any })} className={cn("flex-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all", style.position === p.id ? "bg-blue-600 text-white" : "bg-white text-slate-400 border border-slate-200")}>{p.label}</button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Watermark Section Lengkap */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest"><ImageIcon size={14} className="text-blue-600" /> Branding & Watermark</div>
                            <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                                <button onClick={() => setStyle({ ...style, watermarkType: 'text' })} className={cn("flex-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all", style.watermarkType === 'text' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400")}>Text Mode</button>
                                <button onClick={() => setStyle({ ...style, watermarkType: 'image' })} className={cn("flex-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all", style.watermarkType === 'image' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400")}>Logo PNG</button>
                            </div>

                            {style.watermarkType === 'text' ? (
                                <input className="w-full bg-slate-50 border-slate-100 rounded-xl text-xs font-bold p-4 outline-none focus:ring-1 focus:ring-blue-200" value={style.watermarkText} onChange={e => setStyle({ ...style, watermarkText: e.target.value })} />
                            ) : (
                                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-50 transition-all overflow-hidden bg-slate-50">
                                    {style.watermarkImage ? <img src={style.watermarkImage} className="h-full object-contain p-2" /> : <div className="text-center text-slate-400"><Upload size={16} className="mx-auto mb-1" /><span className="text-[9px] font-bold uppercase tracking-widest">Upload PNG</span></div>}
                                    <input type="file" className="hidden" accept="image/png" onChange={handleImageUpload} />
                                </label>
                            )}

                            {/* Posisi Watermark (6 Titik) */}
                            <div className="space-y-2 mt-4">
                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Posisi Watermark</label>
                                <select className="w-full bg-white border-slate-200 rounded-xl text-xs font-bold py-3 px-3 outline-none" value={style.watermarkPosition} onChange={e => setStyle({ ...style, watermarkPosition: e.target.value as any })}>
                                    <option value="top-left">Atas Kiri</option>
                                    <option value="top-right">Atas Kanan</option>
                                    <option value="middle-left">Tengah Kiri</option>
                                    <option value="middle-right">Tengah Kanan</option>
                                    <option value="bottom-left">Bawah Kiri</option>
                                    <option value="bottom-right">Bawah Kanan</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 shadow-2xl relative overflow-hidden">
                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                    <Coins size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Export Cost</p>
                                    <p className="text-xl font-black">{downloadService?.tokenPrice || 0} Tokens</p>
                                </div>
                            </div>
                            <button onClick={() => toast.success("Styles synced to all segments!")} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 text-blue-400"><RefreshCcw size={18} /></button>
                        </div>
                        <button disabled={isDownloading || !downloadService} onClick={handleDownload} className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-blue-500 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 relative z-10">
                            {isDownloading ? <Loader2 className="animate-spin" /> : <Download size={18} />} Export & Download
                        </button>
                    </section>
                </div>
            </aside>
        </div>
    );
}