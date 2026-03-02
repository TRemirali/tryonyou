"use client";

import { useState, useCallback, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import ChatBot from "../components/ChatBot";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}
function authHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${getToken()}` };
}

/* ── SPINNER ── */
function OrbitalSpinner({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center gap-6 py-8">
            <div className="orbital-spinner"><div className="orbital-spinner-ring" /></div>
            <p className="text-[var(--color-text-secondary)]">{message}</p>
        </div>
    );
}

/* ── IMAGE PICKER MODAL ── */
function ImagePickerModal({ title, items, imageKey, onSelect, onClose }:
    { title: string; items: Array<Record<string, string>>; imageKey: string; onSelect: (id: string, path: string) => void; onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="w-full max-w-2xl rounded-2xl p-6 animate-reveal max-h-[80vh] flex flex-col"
                style={{ background: "rgba(22,17,39,0.98)", border: "1px solid rgba(108,60,225,0.2)" }}
                onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{title}</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-white hover:bg-white/10 transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                {items.length === 0 ? (
                    <div className="text-center py-12 text-[var(--color-text-muted)]">
                        <p className="mb-2">Henüz kayıtlı görsel yok.</p>
                        <p className="text-xs">Yeni yükle seçeneğini kullan.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 overflow-y-auto">
                        {items.map((item) => {
                            const imgSrc = item[imageKey].startsWith("http")
                                ? item[imageKey]
                                : `${API_URL}/${item[imageKey].replace(/^\/?/, "")}`;
                            return (
                                <button key={item.id} onClick={() => onSelect(item.id, imgSrc)}
                                    className="aspect-[3/4] rounded-xl overflow-hidden relative group border-2 border-transparent hover:border-[var(--color-primary)] transition-all duration-200">
                                    <img src={imgSrc} alt="" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-white text-xs font-bold bg-[var(--color-primary)] px-2 py-1 rounded-lg">Seç</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

/* ── UPLOAD ZONE ── */
function UploadZone({ label, hint, icon, accept, onFile, preview, onSavedClick }:
    { label: string; hint: string; icon: React.ReactNode; accept: string; onFile: (f: File) => void; preview: string | null; onSavedClick: () => void }) {
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault(); setDragging(false);
        const f = e.dataTransfer.files[0]; if (f) onFile(f);
    }, [onFile]);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <button onClick={onSavedClick} className="flex-1 py-2 rounded-xl text-xs font-medium border transition-all"
                    style={{ background: "rgba(108,60,225,0.08)", borderColor: "rgba(108,60,225,0.2)", color: "var(--color-primary-light)" }}>
                    📂 Kaydedilmişlerden Seç
                </button>
                <button onClick={() => inputRef.current?.click()} className="flex-1 py-2 rounded-xl text-xs font-medium border transition-all"
                    style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }}>
                    ⬆️ Yeni Yükle
                </button>
            </div>
            <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
                onDrop={handleDrop} onClick={() => inputRef.current?.click()}
                className={`upload-zone relative cursor-pointer rounded-2xl transition-all duration-300 ${dragging ? "border-[var(--color-primary)] scale-[1.01]" : ""}`}
                style={{ minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {preview ? (
                    <div className="relative w-full">
                        <img src={preview} alt="Preview" className="w-full h-[260px] object-cover rounded-2xl animate-image-reveal" />
                        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/0 hover:bg-black/40 transition-all duration-300 group">
                            <span className="opacity-0 group-hover:opacity-100 text-white text-sm font-medium bg-black/60 px-4 py-2 rounded-xl">Değiştir</span>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-[var(--color-primary-light)]"
                            style={{ background: "rgba(108,60,225,0.1)" }}>{icon}</div>
                        <div>
                            <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">{label}</p>
                            <p className="text-xs text-[var(--color-text-muted)]">{hint}</p>
                        </div>
                    </div>
                )}
                <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
            </div>
        </div>
    );
}

/* ── MAIN CONTENT ── */
function TryOnContent() {
    const searchParams = useSearchParams();
    const preselectedGarmentId = searchParams.get("garment");

    const [personFile, setPersonFile] = useState<File | null>(null);
    const [garmentFile, setGarmentFile] = useState<File | null>(null);
    const [personPreview, setPersonPreview] = useState<string | null>(null);
    const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState("Fotoğraflar yükleniyor...");

    const [savedPhotos, setSavedPhotos] = useState<Array<Record<string, string>>>([]);
    const [savedGarments, setSavedGarments] = useState<Array<Record<string, string>>>([]);
    const [showPhotoModal, setShowPhotoModal] = useState(false);
    const [showGarmentModal, setShowGarmentModal] = useState(false);
    const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
    const [selectedGarmentId, setSelectedGarmentId] = useState<string | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<any>(null);

    useEffect(() => {
        if (!getToken()) { window.location.href = "/login"; return; }
        fetch(`${API_URL}/api/tryon/my-photos`, { headers: authHeaders() })
            .then(r => r.ok ? r.json() : []).then(setSavedPhotos).catch(() => { });
        fetch(`${API_URL}/api/tryon/my-garments`, { headers: authHeaders() })
            .then(r => r.ok ? r.json() : []).then(d => {
                setSavedGarments(d);
                if (preselectedGarmentId) {
                    const g = d.find((x: Record<string, string>) => x.id === preselectedGarmentId);
                    if (g) {
                        setSelectedGarmentId(g.id);
                        setGarmentPreview(`${API_URL}/${g.image_path.replace(/^\/?/, "")}`);
                    }
                }
            }).catch(() => { });

        // Kullanıcının beden analizini getir
        fetch(`${API_URL}/api/users/me`, { headers: authHeaders() })
            .then(r => r.ok ? r.json() : null)
            .then(d => {
                if (d && d.ai_analysis) {
                    setAiAnalysis(typeof d.ai_analysis === 'string' ? JSON.parse(d.ai_analysis) : d.ai_analysis);
                }
            }).catch(() => { });
    }, [preselectedGarmentId]);

    const handlePersonFile = (f: File) => {
        setPersonFile(f); setSelectedPhotoId(null);
        setPersonPreview(URL.createObjectURL(f)); setResultUrl(null); setError(null);
    };
    const handleGarmentFile = (f: File) => {
        setGarmentFile(f); setSelectedGarmentId(null);
        setGarmentPreview(URL.createObjectURL(f)); setResultUrl(null); setError(null);
    };
    const handleSelectSavedPhoto = (id: string, previewUrl: string) => {
        setSelectedPhotoId(id); setPersonFile(null); setPersonPreview(previewUrl);
        setShowPhotoModal(false); setResultUrl(null); setError(null);
    };
    const handleSelectSavedGarment = (id: string, previewUrl: string) => {
        setSelectedGarmentId(id); setGarmentFile(null); setGarmentPreview(previewUrl);
        setShowGarmentModal(false); setResultUrl(null); setError(null);
    };

    const handleTryOn = async () => {
        if ((!personFile && !selectedPhotoId) || (!garmentFile && !selectedGarmentId)) {
            setError("Lütfen hem kişi fotoğrafı hem kıyafet seç."); return;
        }
        setProcessing(true); setError(null); setResultUrl(null);

        try {
            let photoId = selectedPhotoId;
            let garmentId = selectedGarmentId;

            if (personFile && !photoId) {
                setStep("Fotoğrafın yükleniyor...");
                const form = new FormData(); form.append("file", personFile);
                const res = await fetch(`${API_URL}/api/tryon/upload-photo`, { method: "POST", headers: authHeaders(), body: form });
                if (!res.ok) throw new Error("Fotoğraf yüklenemedi");
                photoId = (await res.json()).id;
            }
            if (garmentFile && !garmentId) {
                setStep("Kıyafet yükleniyor...");
                const form = new FormData(); form.append("file", garmentFile); form.append("category", "upper");
                const res = await fetch(`${API_URL}/api/tryon/upload-garment`, { method: "POST", headers: authHeaders(), body: form });
                if (!res.ok) throw new Error("Kıyafet yüklenemedi");
                garmentId = (await res.json()).id;
            }

            setStep("IDM-VTON AI işleniyor...");
            const res = await fetch(`${API_URL}/api/tryon/process`, {
                method: "POST",
                headers: { ...authHeaders(), "Content-Type": "application/json" },
                body: JSON.stringify({ photo_id: photoId, garment_id: garmentId }),
            });
            if (!res.ok) throw new Error("İşlem başarısız");
            const result = await res.json();

            if (result.status === "completed" && result.result_image_path) {
                setResultUrl(`${API_URL}/${result.result_image_path.replace(/^\/?/, "")}`);
            } else {
                throw new Error("Deneme tamamlanamadı");
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Beklenmeyen hata");
        } finally {
            setProcessing(false);
        }
    };

    const canTryOn = (personFile || selectedPhotoId) && (garmentFile || selectedGarmentId) && !processing;

    return (
        <>
            {showPhotoModal && <ImagePickerModal title="Kayıtlı Fotoğraflarım" items={savedPhotos} imageKey="photo_path" onSelect={handleSelectSavedPhoto} onClose={() => setShowPhotoModal(false)} />}
            {showGarmentModal && <ImagePickerModal title="Gardrobum" items={savedGarments} imageKey="image_path" onSelect={handleSelectSavedGarment} onClose={() => setShowGarmentModal(false)} />}

            <div className="min-h-screen pt-20 pb-16 px-4 relative">
                <Navbar />
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 right-0 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
                    <div className="absolute bottom-0 left-10 w-72 h-72 rounded-full opacity-8" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
                </div>

                <div className="max-w-5xl mx-auto relative z-10">
                    {/* Header */}
                    <div className="mb-8 animate-reveal">
                        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                            Kıyafet <span className="gradient-text">Dene</span>
                        </h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Fotoğrafını ve kıyafeti seç — AI giydirsin.
                        </p>
                    </div>

                    {/* Upload grid */}
                    <div className="grid md:grid-cols-2 gap-6 mb-8 animate-reveal stagger-1">
                        <div className="glass-card p-5">
                            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-3 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "var(--color-primary)" }}>1</span>
                                Sen
                            </h3>
                            <UploadZone label="Kişi fotoğrafı ekle" hint="Sürükle bırak veya tıkla • JPG, PNG"
                                accept="image/*" onFile={handlePersonFile} preview={personPreview}
                                onSavedClick={() => setShowPhotoModal(true)}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>}
                            />
                        </div>
                        <div className="glass-card p-5">
                            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-3 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "var(--color-accent)" }}>2</span>
                                Kıyafet
                            </h3>
                            <UploadZone label="Kıyafet görseli ekle" hint="Beyaz arka plan önerilir • JPG, PNG"
                                accept="image/*" onFile={handleGarmentFile} preview={garmentPreview}
                                onSavedClick={() => setShowGarmentModal(true)}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" /></svg>}
                            />
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="text-center animate-reveal stagger-2">
                        <button onClick={handleTryOn} disabled={!canTryOn}
                            className="btn-primary btn-shimmer px-10 py-4 rounded-2xl text-base font-bold text-white inline-flex items-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                            {processing ? (
                                <><svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>İşleniyor...</>
                            ) : (
                                <><svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" /></svg>Kıyafeti Dene</>
                            )}
                        </button>
                    </div>

                    {processing && (
                        <div className="mt-10 glass-card p-8 animate-reveal">
                            <OrbitalSpinner message={step} />
                            <p className="text-center text-xs text-[var(--color-text-muted)] mt-4">IDM-VTON AI kıyafeti işliyor — 30-60 saniye sürebilir.</p>
                        </div>
                    )}

                    {error && (
                        <div className="mt-6 p-4 rounded-xl text-sm text-red-400 animate-reveal" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Result */}
                    {resultUrl && (
                        <div className="mt-10 glass-card p-6 animate-reveal">
                            <h2 className="text-lg font-bold text-center mb-6">✨ <span className="gradient-text">Deneme Sonucu</span></h2>
                            <div className="flex flex-col sm:flex-row gap-6 items-center justify-center">
                                {personPreview && (
                                    <div className="text-center">
                                        <p className="text-xs text-[var(--color-text-muted)] mb-2">Orijinal</p>
                                        <img src={personPreview} alt="Orijinal" className="w-48 rounded-xl object-cover" style={{ maxHeight: "320px" }} />
                                    </div>
                                )}
                                <div className="text-[var(--color-primary-light)] text-2xl hidden sm:block">→</div>
                                <div className="text-center">
                                    <p className="text-xs text-[var(--color-text-muted)] mb-2">Kıyafet Denendi</p>
                                    <img src={resultUrl} alt="Sonuç" className="w-48 rounded-xl object-cover animate-image-reveal" style={{ maxHeight: "320px" }} />
                                </div>
                            </div>
                            <div className="flex justify-center gap-3 mt-6 flex-wrap">
                                <a href={resultUrl} download className="btn-primary btn-shimmer px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                                    İndir
                                </a>
                                <a href="/dashboard" className="px-6 py-2.5 rounded-xl text-sm font-medium text-[var(--color-text-secondary)] hover:text-white transition-all border border-[var(--color-border)] hover:border-[var(--color-primary)] inline-flex items-center gap-2">
                                    Denemelerime Git →
                                </a>
                            </div>

                            {/* Beden Tavsiyesi Kutusu */}
                            {aiAnalysis && aiAnalysis.fit_advice && (
                                <div className="mt-8 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 p-5 rounded-2xl relative overflow-hidden text-left w-full mx-auto max-w-2xl animate-reveal">
                                    <div className="absolute top-0 left-0 w-2 h-full bg-[var(--color-accent)]" />
                                    <h4 className="font-bold mb-2 flex items-center gap-2 text-[var(--color-text-primary)]">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--color-accent)]">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" />
                                        </svg>
                                        Sana Özel Fit Önerisi
                                    </h4>
                                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                                        {aiAnalysis.fit_advice}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default function TryOnPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Navbar /></div>}>
            <TryOnContent />
            <ChatBot />
        </Suspense>
    );
}
