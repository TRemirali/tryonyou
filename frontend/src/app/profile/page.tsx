"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}

function authHeaders(json = false) {
    const h: Record<string, string> = { Authorization: `Bearer ${getToken()}` };
    if (json) h["Content-Type"] = "application/json";
    return h;
}

const BODY_SHAPES: Record<string, { emoji: string; label: string; desc: string }> = {
    kum_saati: { emoji: "⏳", label: "Kum Saati", desc: "Göğüs ve kalça benzer, bel belirgin dar." },
    armut: { emoji: "🍐", label: "Armut", desc: "Kalça göğüsten geniş, bel orta genişlikte." },
    elma: { emoji: "🍎", label: "Elma", desc: "Bel bölgesi geniş, göğüs ve kalça dar." },
    dikdortgen: { emoji: "▬", label: "Dikdörtgen", desc: "Göğüs, bel ve kalça benzer ölçülerde." },
    ters_ucgen: { emoji: "🔻", label: "Ters Üçgen", desc: "Omuz/göğüs geniş, kalça dar. Atletik yapı." },
};

const BODY_TYPES = [
    { key: "slim", emoji: "🦴", label: "İnce / Zayıf" },
    { key: "average", emoji: "🧍", label: "Normal" },
    { key: "athletic", emoji: "🏋️", label: "Atletik / Kaslı" },
    { key: "curvy", emoji: "🍑", label: "Dolgun" },
    { key: "plus", emoji: "🧸", label: "Kilolu / Plus Size" },
];

interface Profile {
    id: string;
    email: string;
    full_name: string | null;
    gender: string | null;
    age: number | null;
    height_cm: number | null;
    weight_kg: number | null;
    chest_cm: number | null;
    waist_cm: number | null;
    hip_cm: number | null;
    body_shape: string | null;
    body_type: string | null;
    ai_analysis: string | null;
    credits: number;
    is_premium: boolean;
}

/* ── Measurement Input ── */
function MeasureInput({ label, value, onChange, placeholder, unit = "cm" }: {
    label: string; value: string; onChange: (v: string) => void; placeholder: string; unit?: string;
}) {
    return (
        <div className="relative">
            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">{label}</label>
            <div className="relative">
                <input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 pr-12 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[var(--color-text-muted)]">{unit}</span>
            </div>
        </div>
    );
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const [fullName, setFullName] = useState("");
    const [gender, setGender] = useState("");
    const [ageSt, setAgeSt] = useState("");
    const [heightCm, setHeightCm] = useState("");
    const [weightKg, setWeightKg] = useState("");
    const [chestCm, setChestCm] = useState("");
    const [waistCm, setWaistCm] = useState("");
    const [hipCm, setHipCm] = useState("");
    const [bodyTypeSt, setBodyTypeSt] = useState("");
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [aiLoading, setAiLoading] = useState(false);

    useEffect(() => {
        if (!getToken()) { window.location.href = "/login"; return; }
        fetchProfile();
    }, []);

    async function fetchProfile() {
        try {
            const res = await fetch(`${API_URL}/api/users/me`, { headers: authHeaders() });
            if (!res.ok) throw new Error("Profil yüklenemedi");
            const data: Profile = await res.json();
            setProfile(data);
            setFullName(data.full_name || "");
            setGender(data.gender || "");
            setAgeSt(data.age?.toString() || "");
            setHeightCm(data.height_cm?.toString() || "");
            setWeightKg(data.weight_kg?.toString() || "");
            setChestCm(data.chest_cm?.toString() || "");
            setWaistCm(data.waist_cm?.toString() || "");
            setHipCm(data.hip_cm?.toString() || "");
            setBodyTypeSt(data.body_type || "");
            setAiAnalysis(data.ai_analysis || null);
        } catch { setError("Profil bilgileri yüklenirken hata oluştu"); }
        finally { setLoading(false); }
    }

    async function handleSave() {
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const body: Record<string, unknown> = {};
            if (fullName) body.full_name = fullName;
            if (gender) body.gender = gender;
            if (ageSt) body.age = parseInt(ageSt);
            if (heightCm) body.height_cm = parseFloat(heightCm);
            if (weightKg) body.weight_kg = parseFloat(weightKg);
            if (chestCm) body.chest_cm = parseFloat(chestCm);
            if (waistCm) body.waist_cm = parseFloat(waistCm);
            if (hipCm) body.hip_cm = parseFloat(hipCm);
            if (bodyTypeSt) body.body_type = bodyTypeSt;

            const res = await fetch(`${API_URL}/api/users/me`, {
                method: "PUT",
                headers: authHeaders(true),
                body: JSON.stringify(body),
            });

            if (!res.ok) throw new Error("Kaydetme başarısız");
            const updated = await res.json();
            setProfile(updated);
            setSuccess("Profil güncellendi! ✅");
            setTimeout(() => setSuccess(""), 3000);
        } catch { setError("Profil kaydedilirken hata oluştu"); }
        finally { setSaving(false); }
    }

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
                <div className="absolute top-20 left-0 w-96 h-96 rounded-full opacity-8 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
                <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-6 mesh-gradient-delayed" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
            </div>

            <div className="max-w-2xl mx-auto relative z-10">
                {/* Header */}
                <div className="mb-8 animate-reveal">
                    <h1 className="text-3xl font-bold mb-2">
                        <span className="gradient-text">Profil</span> Ayarları
                    </h1>
                    <p className="text-[var(--color-text-secondary)]">
                        Beden ölçülerini girerek daha doğru sonuçlar alabilirsin.
                    </p>
                </div>

                {/* Account Info */}
                <div className="glass-card p-6 mb-6 animate-reveal stagger-1">
                    <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(139,92,246,0.1)" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[var(--color-primary-light)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                            </svg>
                        </div>
                        Hesap Bilgileri
                    </h2>
                    <div className="grid gap-4">
                        <div>
                            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">E-posta</label>
                            <input
                                type="email"
                                disabled
                                value={profile?.email || ""}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] opacity-60 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Ad Soyad</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Adınız Soyadınız"
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Cinsiyet</label>
                            <select
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all"
                            >
                                <option value="">Seçiniz</option>
                                <option value="male">Erkek</option>
                                <option value="female">Kadın</option>
                                <option value="other">Diğer</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Yaş</label>
                            <input
                                type="number"
                                value={ageSt}
                                onChange={(e) => setAgeSt(e.target.value)}
                                placeholder="25"
                                min={13}
                                max={99}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                            />
                        </div>
                    </div>
                </div>

                {/* Body Shape Card */}
                {profile?.body_shape && BODY_SHAPES[profile.body_shape] && (
                    <div className="glass-card gradient-border p-5 mb-6 animate-reveal stagger-2" style={{ border: "1px solid rgba(108,60,225,0.2)" }}>
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">{BODY_SHAPES[profile.body_shape].emoji}</span>
                            <div>
                                <p className="text-sm font-bold text-[var(--color-text-primary)]">
                                    Vücut Şekli: <span className="gradient-text">{BODY_SHAPES[profile.body_shape].label}</span>
                                </p>
                                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{BODY_SHAPES[profile.body_shape].desc}</p>
                                <p className="text-[10px] text-[var(--color-text-muted)] mt-1">Ölçülerini güncellediğinde otomatik yeniden hesaplanır.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* AI Analysis Card */}
                <div className="glass-card p-5 mb-6 animate-reveal stagger-2" style={{ background: "rgba(255,107,157,0.04)", border: "1px solid rgba(255,107,157,0.1)" }}>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <span className="text-base">🤖</span>
                            <span className="text-sm font-semibold text-[var(--color-text-primary)]">AI Stil Danışmanı</span>
                        </div>
                        <button
                            onClick={async () => {
                                setAiLoading(true);
                                try {
                                    // Eğer zaten analiz varsa cache'i temizle (yeniden analiz için)
                                    if (aiAnalysis) {
                                        await fetch(`${API_URL}/api/agent/body-analysis/cache`, {
                                            method: "DELETE",
                                            headers: authHeaders(),
                                        });
                                    }
                                    const res = await fetch(`${API_URL}/api/agent/body-analysis`, {
                                        method: "POST",
                                        headers: authHeaders(),
                                    });
                                    if (res.ok) {
                                        const data = await res.json();
                                        setAiAnalysis(data.analysis);
                                    }
                                } catch { /* silent */ }
                                finally { setAiLoading(false); }
                            }}
                            disabled={aiLoading}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                            style={{ background: "rgba(108,60,225,0.1)", color: "var(--color-primary-light)" }}
                        >
                            {aiLoading ? "Analiz ediliyor..." : aiAnalysis ? "🔄 Yeniden Analiz" : "✨ Analiz Yap"}
                        </button>
                    </div>
                    {aiAnalysis ? (
                        <div className="text-xs text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-line">
                            {aiAnalysis}
                        </div>
                    ) : (
                        <p className="text-xs text-[var(--color-text-muted)]">
                            Ölçülerini kaydettikten sonra AI analiz butonuna tıkla.
                        </p>
                    )}
                </div>

                {/* Body Measurements */}
                <div className="glass-card p-6 mb-6 animate-reveal stagger-2">
                    <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,107,157,0.1)" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[var(--color-accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
                            </svg>
                        </div>
                        Beden Ölçüleri
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)] mb-4 px-1">
                        Bu bilgiler opsiyoneldir. Daha iyi beden tavsiyesi almak için girebilirsiniz.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <MeasureInput label="Boy" value={heightCm} onChange={setHeightCm} placeholder="175" />
                        <MeasureInput label="Kilo" value={weightKg} onChange={setWeightKg} placeholder="70" unit="kg" />
                        <MeasureInput label="Göğüs" value={chestCm} onChange={setChestCm} placeholder="95" />
                        <MeasureInput label="Bel" value={waistCm} onChange={setWaistCm} placeholder="80" />
                        <MeasureInput label="Kalça" value={hipCm} onChange={setHipCm} placeholder="95" />
                        <div>
                            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Vücut Tipi</label>
                            <select
                                value={bodyTypeSt}
                                onChange={(e) => setBodyTypeSt(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all"
                            >
                                <option value="">Seçiniz</option>
                                {BODY_TYPES.map(bt => (
                                    <option key={bt.key} value={bt.key}>{bt.emoji} {bt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Plan Info */}
                <div className="glass-card gradient-border p-6 mb-6 animate-reveal stagger-3" style={{ border: "1px solid rgba(108,60,225,0.2)" }}>
                    <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(245,158,11,0.1)" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[var(--color-warning)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                            </svg>
                        </div>
                        Plan & Krediler
                    </h2>
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-[var(--color-text-secondary)]">
                                Plan: <span className="font-semibold text-[var(--color-text-primary)]">
                                    {profile?.is_premium ? "Premium ⭐" : "Ücretsiz"}
                                </span>
                            </div>
                            <div className="text-sm text-[var(--color-text-secondary)] mt-1">
                                Kalan Kredi: <span className="font-semibold gradient-text">
                                    {profile?.is_premium ? "Sınırsız" : profile?.credits ?? 3}
                                </span>
                            </div>
                        </div>
                        {!profile?.is_premium && (
                            <button
                                className="btn-primary btn-shimmer px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                                onClick={() => alert("Premium abonelik çok yakında! 🚀")}
                            >
                                Premium&apos;a Geç
                            </button>
                        )}
                    </div>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-4 p-4 rounded-xl text-sm text-red-400" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-4 p-4 rounded-xl text-sm text-emerald-400" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
                        {success}
                    </div>
                )}

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full btn-primary btn-shimmer py-3.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                    {saving ? (
                        <>
                            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Kaydediliyor...
                        </>
                    ) : "Değişiklikleri Kaydet"}
                </button>
            </div>
        </div>
    );
}
