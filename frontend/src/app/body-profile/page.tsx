"use client";

import { useState, useCallback, useEffect, useRef, Suspense } from "react";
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
                        <p className="text-xs">Önce Try-On sayfasından yüzünü/vücudunu içeren bir fotoğraf yükle.</p>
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

function BodyProfileContent() {
    const [savedPhotos, setSavedPhotos] = useState<Array<Record<string, string>>>([]);
    const [showPhotoModal, setShowPhotoModal] = useState(false);

    const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
    const [personPreview, setPersonPreview] = useState<string | null>(null);
    const [personFile, setPersonFile] = useState<File | null>(null);

    const [processing, setProcessing] = useState(false);
    const [analysisData, setAnalysisData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState("Vücudunuz analiz ediliyor...");

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!getToken()) { window.location.href = "/login"; return; }
        fetch(`${API_URL}/api/tryon/my-photos`, { headers: authHeaders() })
            .then(r => r.ok ? r.json() : []).then(setSavedPhotos).catch(() => { });
    }, []);

    const handlePersonFile = (f: File) => {
        setPersonFile(f); setSelectedPhotoId(null);
        setPersonPreview(URL.createObjectURL(f)); setAnalysisData(null); setError(null);
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const f = e.dataTransfer.files[0]; if (f) handlePersonFile(f);
    }, []);

    const handleSelectSavedPhoto = (id: string, previewUrl: string) => {
        setSelectedPhotoId(id); setPersonFile(null); setPersonPreview(previewUrl);
        setShowPhotoModal(false); setAnalysisData(null); setError(null);
    };

    const handleAnalyze = async () => {
        if (!personFile && !selectedPhotoId) {
            setError("Lütfen analiz edilecek bir fotoğraf seçin."); return;
        }
        setProcessing(true); setError(null); setAnalysisData(null);

        try {
            let photoId = selectedPhotoId;

            // Fotoğraf yeni yüklenmişse önce backend'e gönder
            if (personFile && !photoId) {
                setStep("Fotoğraf yükleniyor...");
                const form = new FormData(); form.append("file", personFile);
                const res = await fetch(`${API_URL}/api/tryon/upload-photo`, { method: "POST", headers: authHeaders(), body: form });
                if (!res.ok) throw new Error("Fotoğraf yüklenemedi");
                photoId = (await res.json()).id;
            }

            setStep("Milimetrik Segmentasyon & Fit Analizi yapılıyor...");
            const res = await fetch(`${API_URL}/api/agent/measure-photo/${photoId}`, {
                method: "POST",
                headers: { ...authHeaders() },
            });
            const result = await res.json();

            if (!res.ok || result.error) throw new Error(result.error || "İşlem başarısız");

            setAnalysisData(result.analysis);

        } catch (e) {
            setError(e instanceof Error ? e.message : "Beklenmeyen hata");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <>
            {showPhotoModal && <ImagePickerModal title="Kayıtlı Fotoğraflarım" items={savedPhotos} imageKey="photo_path" onSelect={handleSelectSavedPhoto} onClose={() => setShowPhotoModal(false)} />}

            <div className="min-h-screen pt-20 pb-16 px-4 relative">
                <Navbar />
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-0 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
                    <div className="absolute bottom-0 right-10 w-72 h-72 rounded-full opacity-8" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
                </div>

                <div className="max-w-4xl mx-auto relative z-10">
                    <div className="mb-8 animate-reveal text-center">
                        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                            Vücut <span className="gradient-text">Analizi & Beden Önerisi</span>
                        </h1>
                        <p className="text-[var(--color-text-secondary)]">
                            MediaPipe ve Zeekit-tarzı yaklaşım ile milimetrik ölçü analizi yapın.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 animate-reveal stagger-1">
                        {/* Sol Taraf: Yükleme */}
                        <div className="glass-card p-6 flex flex-col gap-4">
                            <h3 className="text-lg font-semibold flex items-center gap-2">📷 Boydan Fotoğrafınız</h3>

                            <div className="flex gap-2">
                                <button onClick={() => setShowPhotoModal(true)} className="flex-1 py-3 rounded-xl text-sm font-medium border transition-all"
                                    style={{ background: "rgba(108,60,225,0.08)", borderColor: "rgba(108,60,225,0.2)", color: "var(--color-primary-light)" }}>
                                    📂 Kayıtlılardan Seç
                                </button>
                                <button onClick={() => inputRef.current?.click()} className="flex-1 py-3 rounded-xl text-sm font-medium border transition-all"
                                    style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }}>
                                    ⬆️ Yeni Yükle
                                </button>
                            </div>

                            <div
                                onDragOver={(e) => { e.preventDefault(); }}
                                onDrop={handleDrop}
                                onClick={() => inputRef.current?.click()}
                                className="upload-zone relative cursor-pointer rounded-2xl transition-all duration-300 hover:border-[var(--color-primary)]"
                                style={{ minHeight: "350px", display: "flex", alignItems: "center", justifyContent: "center" }}
                            >
                                {personPreview ? (
                                    <div className="relative w-full h-full flex justify-center">
                                        <img src={personPreview} alt="Preview" className="h-[350px] object-cover rounded-2xl animate-image-reveal" />
                                        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/0 hover:bg-black/40 transition-all duration-300 group">
                                            <span className="opacity-0 group-hover:opacity-100 text-white text-sm font-medium bg-black/60 px-4 py-2 rounded-xl">Değiştir</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
                                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[var(--color-accent)]"
                                            style={{ background: "rgba(255,107,157,0.1)" }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-8">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">Cihazından boy fotoğrafını çek/yükle</p>
                                            <p className="text-xs text-[var(--color-text-muted)]">Belin ile omuzlarının aynı anda görünmesi analizi kolaylaştırır.</p>
                                        </div>
                                    </div>
                                )}
                                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handlePersonFile(e.target.files[0])} />
                            </div>

                            <button onClick={handleAnalyze} disabled={!personPreview || processing}
                                className="btn-primary btn-shimmer w-full py-4 rounded-xl text-base font-bold text-white flex justify-center items-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed transition-all mt-2">
                                {processing ? (
                                    <><svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>{step}</>
                                ) : (
                                    <>🔍 Yapay Zeka ile Analiz Et</>
                                )}
                            </button>
                            {error && (
                                <div className="p-3 rounded-lg text-sm text-red-400 text-center" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                    ⚠️ {error}
                                </div>
                            )}
                        </div>

                        {/* Sağ Taraf: Analiz Sonucu */}
                        <div className="glass-card p-6 flex flex-col justify-center min-h-[500px]">
                            {processing ? (
                                <OrbitalSpinner message={step} />
                            ) : analysisData ? (
                                <div className="animate-reveal flex flex-col items-center">
                                    <div className="w-20 h-20 rounded-full mb-4 flex items-center justify-center text-3xl shadow-lg border-2 border-[var(--color-primary)]" style={{ background: "rgba(108,60,225,0.15)" }}>
                                        {analysisData.shape_suggestion === 'ters_ucgen' ? '🔻' : analysisData.shape_suggestion === 'armut' ? '🍐' : '⏳'}
                                    </div>
                                    <h2 className="text-2xl font-bold mb-1 gradient-text">
                                        {analysisData.shape_suggestion === 'ters_ucgen' ? 'Ters Üçgen / Atletik' :
                                            analysisData.shape_suggestion === 'armut' ? 'Armut Vücut Tipi' :
                                                analysisData.shape_suggestion === 'kum_saati_veya_dikdortgen' ? 'Kum Saati / Dikdörtgen' : 'Bilinmiyor'}
                                    </h2>
                                    <p className="text-[var(--color-primary-light)] font-mono text-sm mb-8 opacity-80">(MediaPipe Segmentasyon #{Math.floor(Math.random() * 10000)})</p>

                                    <div className="w-full bg-black/20 rounded-xl p-5 mb-8 border border-white/5 space-y-4">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-[var(--color-text-secondary)]">Omuz Genişliği (AI Tahmini):</span>
                                            <span className="font-bold text-white">{analysisData.estimated_shoulder_cm} cm</span>
                                        </div>
                                        <div className="mx-auto w-full h-[1px] bg-white/10" />
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-[var(--color-text-secondary)]">Kalça Genişliği (AI Tahmini):</span>
                                            <span className="font-bold text-white">{analysisData.estimated_hip_cm} cm</span>
                                        </div>
                                        <div className="mx-auto w-full h-[1px] bg-white/10" />
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-[var(--color-text-secondary)]">Omuz/Kalça Oranı:</span>
                                            <span className="font-bold text-white">{analysisData.shoulder_hip_ratio}x</span>
                                        </div>
                                    </div>

                                    <div className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 p-5 rounded-2xl relative overflow-hidden text-left w-full">
                                        <div className="absolute top-0 left-0 w-2 h-full bg-[var(--color-accent)]" />
                                        <h4 className="font-bold mb-2 flex items-center gap-2 text-[var(--color-text-primary)]">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--color-accent)]">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" />
                                            </svg>
                                            Yapay Zeka Beden (Fit) Önerisi
                                        </h4>
                                        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                                            {analysisData.fit_advice}
                                        </p>
                                    </div>

                                    <button className="mt-8 text-sm text-[var(--color-primary-light)] underline hover:text-white transition-colors" onClick={() => setAnalysisData(null)}>
                                        Yeniden Analiz Et
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center text-[var(--color-text-muted)] opacity-50 flex flex-col items-center gap-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="size-16">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
                                    </svg>
                                    <p>Fotoğraf yükleyip analiz butonuna bastığınızda<br />detaylı beden raporunuz burada belirecektir.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default function BodyProfilePage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Navbar /></div>}>
            <BodyProfileContent />
            <ChatBot />
        </Suspense>
    );
}
