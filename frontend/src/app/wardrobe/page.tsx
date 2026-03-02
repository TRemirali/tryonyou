"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}
function authHeaders() {
    return { Authorization: `Bearer ${getToken()}` };
}

interface Garment {
    id: string;
    image_path: string;
    category: string;
    created_at: string;
}

const CATEGORY_LABELS: Record<string, string> = {
    upper: "Üst Giyim",
    lower: "Alt Giyim",
    dress: "Elbise",
    outerwear: "Dış Giyim",
};

export default function WardrobePage() {
    const [garments, setGarments] = useState<Garment[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [category, setCategory] = useState("upper");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmId, setConfirmId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!getToken()) { window.location.href = "/login"; return; }
        fetchGarments();
    }, []);

    async function fetchGarments() {
        try {
            const res = await fetch(`${API_URL}/api/tryon/my-garments`, { headers: authHeaders() });
            if (res.ok) setGarments(await res.json());
        } catch { setError("Kıyafetler yüklenemedi"); }
        finally { setLoading(false); }
    }

    async function handleUpload(file: File) {
        setUploading(true);
        setError("");
        try {
            const form = new FormData();
            form.append("file", file);
            form.append("category", category);
            const res = await fetch(`${API_URL}/api/tryon/upload-garment`, {
                method: "POST",
                headers: authHeaders(),
                body: form,
            });
            if (!res.ok) throw new Error("Yükleme başarısız");
            await fetchGarments();
        } catch { setError("Kıyafet yüklenemedi"); }
        finally { setUploading(false); }
    }

    async function handleDelete(id: string) {
        setDeletingId(id);
        try {
            const res = await fetch(`${API_URL}/api/tryon/garments/${id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });
            if (res.ok) setGarments(prev => prev.filter(g => g.id !== id));
        } catch { setError("Silme başarısız"); }
        finally { setDeletingId(null); setConfirmId(null); }
    }

    function handleTryOn(garmentId: string) {
        window.location.href = `/try-on?garment=${garmentId}`;
    }

    return (
        <div className="min-h-screen pt-20 pb-16 px-4 relative">
            <Navbar />

            {/* Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-0 w-96 h-96 rounded-full opacity-8" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
                <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-6" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Header */}
                <div className="mb-8 animate-reveal flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                            <span className="gradient-text">Gardrop</span>um
                        </h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Kaydedilmiş kıyafetlerin — seç ve kolayca dene.
                        </p>
                    </div>

                    {/* Upload area */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="px-4 py-2.5 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none input-glow"
                        >
                            {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                                <option key={v} value={v}>{l}</option>
                            ))}
                        </select>
                        <button
                            onClick={() => fileRef.current?.click()}
                            disabled={uploading}
                            className="btn-primary btn-shimmer px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-50"
                        >
                            {uploading ? (
                                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                            )}
                            {uploading ? "Yükleniyor..." : "Kıyafet Ekle"}
                        </button>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                        />
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-4 rounded-xl text-sm text-red-400 animate-reveal" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center py-24">
                        <div className="orbital-spinner"><div className="orbital-spinner-ring" /></div>
                    </div>
                ) : garments.length === 0 ? (
                    <div className="glass-card p-20 text-center animate-reveal-scale">
                        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
                            style={{ background: "rgba(108,60,225,0.1)", border: "1px solid rgba(108,60,225,0.15)" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-primary-light)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">Gardrobun boş</h3>
                        <p className="text-sm text-[var(--color-text-muted)] mb-6">İlk kıyafetin ekleyip sanal olarak deneye başla!</p>
                        <button
                            onClick={() => fileRef.current?.click()}
                            className="btn-primary btn-shimmer px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            İlk Kıyafeti Ekle
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {garments.map((g, i) => {
                            const imgSrc = `${API_URL}/${g.image_path.replace(/^\/?/, "")}`;
                            const isConfirming = confirmId === g.id;
                            const isDeleting = deletingId === g.id;
                            return (
                                <div
                                    key={g.id}
                                    className={`glass-card overflow-hidden group relative transition-all duration-300 hover:scale-[1.03] hover:border-[rgba(139,92,246,0.35)] animate-reveal stagger-${(i % 4) + 1}`}
                                >
                                    {/* Image */}
                                    <div className="aspect-[3/4] relative overflow-hidden bg-[var(--color-surface)]">
                                        <img
                                            src={imgSrc}
                                            alt="Kıyafet"
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        {/* Overlay on hover */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        {/* Try on button */}
                                        <button
                                            onClick={() => handleTryOn(g.id)}
                                            className="absolute bottom-3 left-3 right-3 py-2 rounded-lg text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
                                            style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}
                                        >
                                            ✨ Bu Kıyafeti Dene
                                        </button>
                                    </div>

                                    {/* Footer */}
                                    <div className="p-2.5 flex items-center justify-between">
                                        <span className="text-xs text-[var(--color-text-muted)]">
                                            {CATEGORY_LABELS[g.category] || g.category}
                                        </span>
                                        {/* Delete button */}
                                        <button
                                            onClick={() => {
                                                if (isConfirming) handleDelete(g.id);
                                                else { setConfirmId(g.id); setTimeout(() => setConfirmId(null), 3000); }
                                            }}
                                            disabled={isDeleting}
                                            title={isConfirming ? "Emin misin? Tekrar tıkla" : "Sil"}
                                            className={`p-1.5 rounded-lg transition-all duration-200 ${isConfirming ? "bg-red-500/20 text-red-400" : "text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10"}`}
                                        >
                                            {isDeleting ? (
                                                <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>

                                    {/* Confirm tooltip */}
                                    {isConfirming && (
                                        <div className="absolute top-2 left-2 right-2 px-2 py-1.5 rounded-lg bg-red-500/90 text-white text-[10px] text-center font-medium animate-tooltip z-20">
                                            Silmek için çöp kutusuna tekrar tıkla
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
