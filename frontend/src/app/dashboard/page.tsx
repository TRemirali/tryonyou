"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import ChatBot from "../components/ChatBot";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}

function authHeaders() {
    return { Authorization: `Bearer ${getToken()}` };
}

interface TryOnResult {
    id: string;
    status: string;
    result_image_path: string | null;
    garment_image_path: string | null;
    photo_path: string | null;
    created_at: string;
}

interface UserProfile {
    id: string;
    email: string;
    full_name: string | null;
    credits: number;
    is_premium: boolean;
}

function timeAgo(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return "Az önce";
    if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} saat önce`;
    return `${Math.floor(diff / 86400)} gün önce`;
}

/* ── Animated Counter ── */
function AnimatedCounter({ target, color }: { target: number | string; color: string }) {
    const [display, setDisplay] = useState("0");

    useEffect(() => {
        if (typeof target === "string") { setDisplay(target); return; }
        let start = 0;
        const end = target;
        if (end === 0) { setDisplay("0"); return; }
        const duration = 600;
        const stepTime = Math.max(Math.floor(duration / end), 16);
        const timer = setInterval(() => {
            start += 1;
            setDisplay(String(start));
            if (start >= end) clearInterval(timer);
        }, stepTime);
        return () => clearInterval(timer);
    }, [target]);

    return <div className="text-2xl font-bold count-pop" style={{ color }}>{display}</div>;
}

export default function DashboardPage() {
    const [results, setResults] = useState<TryOnResult[]>([]);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    useEffect(() => {
        if (!getToken()) { window.location.href = "/login"; return; }

        async function fetchData() {
            try {
                const [resResults, resProfile] = await Promise.all([
                    fetch(`${API_URL}/api/tryon/results`, { headers: authHeaders() }),
                    fetch(`${API_URL}/api/users/me`, { headers: authHeaders() }),
                ]);
                if (resResults.ok) setResults(await resResults.json());
                if (resProfile.ok) setProfile(await resProfile.json());
            } catch { console.error("Veri yüklenirken hata"); }
            finally { setLoading(false); }
        }
        fetchData();
    }, []);

    const handleDelete = async (resultId: string) => {
        setDeletingId(resultId);
        try {
            const res = await fetch(`${API_URL}/api/tryon/results/${resultId}`, {
                method: "DELETE",
                headers: authHeaders(),
            });
            if (res.ok) {
                setResults(prev => prev.filter(r => r.id !== resultId));
            }
        } catch { console.error("Silme hatası"); }
        finally {
            setDeletingId(null);
            setConfirmDeleteId(null);
        }
    };

    const completedResults = results.filter((r) => r.status === "completed" || r.result_image_path);
    const processingResults = results.filter((r) => r.status === "processing" || r.status === "pending");

    const stats = [
        { value: results.length, label: "Toplam Deneme", color: "var(--color-primary-light)", icon: "M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" },
        { value: completedResults.length, label: "Başarılı", color: "var(--color-success)", icon: "m4.5 12.75 6 6 9-13.5" },
        { value: results.filter((r) => r.status === "failed").length, label: "Başarısız", color: "var(--color-accent)", icon: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126Z" },
        { value: profile?.is_premium ? "∞" : (profile?.credits ?? "—"), label: "Kalan Kredi", color: "var(--color-warning)", icon: "M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
    ];

    if (loading) {
        return (
            <div className="min-h-screen pt-20 flex items-center justify-center">
                <Navbar />
                <div className="orbital-spinner">
                    <div className="orbital-spinner-ring" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-20 pb-16 px-4 relative">
            <Navbar />

            {/* Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 right-0 w-96 h-96 rounded-full opacity-8 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
                <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-6 mesh-gradient-delayed" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Welcome Section */}
                <div className="mb-10 animate-reveal">
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        Hoş geldin
                        {profile?.full_name ? (
                            <span className="gradient-text">, {profile.full_name}</span>
                        ) : (
                            <span className="gradient-text">!</span>
                        )}
                    </h1>
                    <p className="text-[var(--color-text-secondary)]">
                        Sanal deneme sonuçlarını buradan takip edebilirsin.
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                    {stats.map((s, i) => (
                        <div key={i} className={`glass-card p-5 text-center group hover:scale-[1.03] transition-transform duration-300 animate-reveal stagger-${i + 1}`}>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 transition-all duration-300 group-hover:scale-110"
                                style={{ background: `${s.color}12`, color: s.color }}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                                </svg>
                            </div>
                            <AnimatedCounter target={s.value} color={s.color} />
                            <div className="text-xs text-[var(--color-text-muted)] mt-1">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                    <a href="/try-on" className="glass-card p-5 group hover:scale-[1.03] transition-all duration-300 animate-reveal stagger-1 block">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110" style={{ background: "rgba(108,60,225,0.1)" }}>
                            <span className="text-lg">👗</span>
                        </div>
                        <div className="text-sm font-semibold text-[var(--color-text-primary)]">Sanal Deneme</div>
                        <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Kıyafet dene</div>
                    </a>
                    <div onClick={() => window.dispatchEvent(new Event("open-chatbot"))} className="glass-card p-5 group hover:scale-[1.03] transition-all duration-300 animate-reveal stagger-2 cursor-pointer relative overflow-hidden" style={{ border: "1px solid rgba(108,60,225,0.2)" }}>
                        <div className="absolute inset-0 opacity-5" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }} />
                        <div className="relative">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110" style={{ background: "rgba(255,107,157,0.1)" }}>
                                <span className="text-lg">🤖</span>
                            </div>
                            <div className="text-sm font-semibold text-[var(--color-text-primary)]">AI Stil Danışmanı</div>
                            <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Chatbot ile sor</div>
                            <span className="absolute top-0 right-0 px-1.5 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))", color: "white" }}>YENİ</span>
                        </div>
                    </div>
                    <a href="/wardrobe" className="glass-card p-5 group hover:scale-[1.03] transition-all duration-300 animate-reveal stagger-3 block">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110" style={{ background: "rgba(245,158,11,0.1)" }}>
                            <span className="text-lg">🗄️</span>
                        </div>
                        <div className="text-sm font-semibold text-[var(--color-text-primary)]">Gardırop</div>
                        <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Kıyafetlerim</div>
                    </a>
                    <a href="/profile" className="glass-card p-5 group hover:scale-[1.03] transition-all duration-300 animate-reveal stagger-4 block">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110" style={{ background: "rgba(16,185,129,0.1)" }}>
                            <span className="text-lg">📊</span>
                        </div>
                        <div className="text-sm font-semibold text-[var(--color-text-primary)]">Beden Analizi</div>
                        <div className="text-xs text-[var(--color-text-muted)] mt-0.5">AI analiz & profil</div>
                    </a>
                </div>

                {/* Results Section */}
                <div className="animate-reveal">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-xl font-bold">
                            Son <span className="gradient-text">Denemeler</span>
                        </h2>
                        <div className="flex items-center gap-3">
                            {results.length > 0 && (
                                <span className="text-xs text-[var(--color-text-muted)] px-3 py-1 rounded-full" style={{ background: "rgba(108,60,225,0.1)" }}>
                                    {results.length} deneme
                                </span>
                            )}
                            <a href="/try-on" className="btn-primary btn-shimmer px-5 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                                Yeni Deneme
                            </a>
                        </div>
                    </div>

                    {results.length === 0 ? (
                        <div className="glass-card p-16 text-center animate-reveal-scale">
                            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
                                style={{ background: "rgba(108,60,225,0.1)", border: "1px solid rgba(108,60,225,0.15)" }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-primary-light)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">Henüz deneme yapmadın</h3>
                            <p className="text-sm text-[var(--color-text-muted)] mb-6">İlk sanal denemeni yap ve sonucunu burada gör!</p>
                            <a href="/try-on" className="btn-primary btn-shimmer px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2">
                                İlk Denemeni Yap
                            </a>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {results.map((result, i) => {
                                const imgSrc = result.result_image_path
                                    ? `${API_URL}/${result.result_image_path.replace(/^\/?/, "")}`
                                    : null;
                                const isConfirming = confirmDeleteId === result.id;
                                const isDeleting = deletingId === result.id;
                                const isProcessing = result.status === "processing" || result.status === "pending";

                                return (
                                    <div
                                        key={result.id}
                                        className={`glass-card overflow-hidden group cursor-pointer transition-all duration-300 hover:border-[rgba(139,92,246,0.35)] hover:scale-[1.03] relative animate-reveal stagger-${(i % 4) + 1}`}
                                    >
                                        <div onClick={() => imgSrc && setSelectedImage(imgSrc)}>
                                            {imgSrc ? (
                                                <div className="aspect-[3/4] relative overflow-hidden">
                                                    <img
                                                        src={imgSrc}
                                                        alt="Try-on result"
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                                    <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                        <span className="text-xs text-white/80">{timeAgo(result.created_at)}</span>
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            ) : isProcessing ? (
                                                <div className="aspect-[3/4] flex flex-col items-center justify-center bg-[var(--color-surface)] p-4 text-center">
                                                    <div className="orbital-spinner mb-3 scale-75">
                                                        <div className="orbital-spinner-ring" />
                                                    </div>
                                                    <span className="text-[var(--color-text-muted)] text-xs font-medium">İşleniyor...</span>
                                                </div>
                                            ) : (
                                                <div className="aspect-[3/4] flex items-center justify-center bg-[var(--color-surface)]">
                                                    <span className="text-[var(--color-text-danger)] text-sm">{result.status === 'failed' ? 'Hata Oluştu' : 'Görsel Yok'}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Delete button */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (isConfirming) {
                                                    handleDelete(result.id);
                                                } else {
                                                    setConfirmDeleteId(result.id);
                                                    setTimeout(() => setConfirmDeleteId(null), 3000);
                                                }
                                            }}
                                            disabled={isDeleting}
                                            className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all duration-200 ${isConfirming
                                                ? "bg-red-500/90 text-white opacity-100 scale-100"
                                                : "bg-black/50 text-white/60 hover:text-white hover:bg-red-500/80 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
                                                }`}
                                            title={isConfirming ? "Emin misin? Tekrar tıkla" : "Sil"}
                                        >
                                            {isDeleting ? (
                                                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                </svg>
                                            )}
                                        </button>

                                        {/* Confirm tooltip */}
                                        {isConfirming && (
                                            <div className="absolute top-11 right-2 px-2 py-1 rounded-lg bg-red-500/90 text-white text-[10px] font-medium animate-tooltip whitespace-nowrap z-20">
                                                Silmek için tekrar tıkla
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Lightbox Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-3xl w-full max-h-[90vh] animate-image-reveal" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors p-1"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <img src={selectedImage} alt="Try-on result" className="w-full h-full object-contain rounded-2xl" />
                        <div className="flex justify-center gap-4 mt-4">
                            <a
                                href={selectedImage}
                                download
                                className="btn-primary btn-shimmer px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                </svg>
                                İndir
                            </a>
                        </div>
                    </div>
                </div>
            )}

            <ChatBot />
        </div>
    );
}
