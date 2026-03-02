"use client";

import { useState } from "react";

const API_URL = "http://localhost:8000";

/* ── Static Data ── */
const BODY_SHAPES: Record<string, { emoji: string; label: string; desc: string }> = {
    kum_saati: { emoji: "⏳", label: "Kum Saati", desc: "Göğüs ve kalça benzer, bel belirgin dar." },
    armut: { emoji: "🍐", label: "Armut", desc: "Kalça göğüsten geniş, bel orta genişlikte." },
    elma: { emoji: "🍎", label: "Elma", desc: "Bel bölgesi geniş, göğüs ve kalça dar." },
    dikdortgen: { emoji: "▬", label: "Dikdörtgen", desc: "Göğüs, bel ve kalça benzer ölçülerde." },
    ters_ucgen: { emoji: "🔻", label: "Ters Üçgen", desc: "Omuz/göğüs geniş, kalça dar. Atletik yapı." },
};

const BODY_TYPES = [
    { key: "slim", emoji: "🦴", label: "İnce", desc: "Zayıf, dar yapılı" },
    { key: "average", emoji: "🧍", label: "Normal", desc: "Standart vücut" },
    { key: "athletic", emoji: "🏋️", label: "Atletik", desc: "Kaslı, spor yapan" },
    { key: "curvy", emoji: "🍑", label: "Dolgun", desc: "Geniş kalça/göğüs" },
    { key: "plus", emoji: "🧸", label: "Kilolu", desc: "Plus size, geniş yapı" },
];

/* ── Components ── */
function StepProgress({ current, total }: { current: number; total: number }) {
    return (
        <div className="flex gap-2 mb-8">
            {Array.from({ length: total }, (_, i) => (
                <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(108,60,225,0.15)" }}>
                    <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                            width: i < current ? "100%" : i === current ? "50%" : "0%",
                            background: "linear-gradient(90deg, var(--color-primary), var(--color-accent))",
                        }}
                    />
                </div>
            ))}
        </div>
    );
}

function NumberInput({ label, value, onChange, placeholder, unit, min, max }: {
    label: string; value: string; onChange: (v: string) => void; placeholder: string; unit: string; min?: number; max?: number;
}) {
    return (
        <div>
            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">{label}</label>
            <div className="relative">
                <input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    min={min}
                    max={max}
                    className="w-full px-4 py-3 pr-12 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[var(--color-text-muted)]">{unit}</span>
            </div>
        </div>
    );
}

function GenderSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const options = [
        { key: "male", label: "Erkek", emoji: "👨" },
        { key: "female", label: "Kadın", emoji: "👩" },
        { key: "other", label: "Diğer", emoji: "🧑" },
    ];
    return (
        <div>
            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-2">Cinsiyet</label>
            <div className="grid grid-cols-3 gap-3">
                {options.map((opt) => (
                    <button
                        key={opt.key}
                        type="button"
                        onClick={() => onChange(opt.key)}
                        className="py-3 rounded-xl text-sm font-medium transition-all duration-200 border"
                        style={{
                            background: value === opt.key ? "rgba(108,60,225,0.15)" : "rgba(255,255,255,0.03)",
                            borderColor: value === opt.key ? "var(--color-primary)" : "var(--color-border)",
                            color: value === opt.key ? "var(--color-primary-light)" : "var(--color-text-secondary)",
                        }}
                    >
                        <span className="text-lg">{opt.emoji}</span>
                        <span className="block text-xs mt-0.5">{opt.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function BodyTypeSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
        <div>
            <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-2">Vücut Tipi</label>
            <div className="grid grid-cols-2 gap-3">
                {BODY_TYPES.map((bt) => (
                    <button
                        key={bt.key}
                        type="button"
                        onClick={() => onChange(bt.key)}
                        className="p-3 rounded-xl text-left transition-all duration-200 border"
                        style={{
                            background: value === bt.key ? "rgba(108,60,225,0.12)" : "rgba(255,255,255,0.03)",
                            borderColor: value === bt.key ? "var(--color-primary)" : "var(--color-border)",
                        }}
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xl">{bt.emoji}</span>
                            <div>
                                <span className="block text-sm font-medium" style={{ color: value === bt.key ? "var(--color-primary-light)" : "var(--color-text-primary)" }}>
                                    {bt.label}
                                </span>
                                <span className="block text-[10px] text-[var(--color-text-muted)]">{bt.desc}</span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ── Main Page ── */
export default function RegisterPage() {
    const [step, setStep] = useState(0);

    // Step 0
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Step 1
    const [gender, setGender] = useState("");
    const [bodyType, setBodyType] = useState("average");
    const [age, setAge] = useState("");
    const [heightCm, setHeightCm] = useState("");
    const [weightKg, setWeightKg] = useState("");

    // Step 2
    const [chestCm, setChestCm] = useState("");
    const [waistCm, setWaistCm] = useState("");
    const [hipCm, setHipCm] = useState("");
    const [skipMeasurements, setSkipMeasurements] = useState(false);

    // Result
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [bodyShape, setBodyShape] = useState<string | null>(null);
    const [estimatedData, setEstimatedData] = useState<Record<string, number> | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [aiLoading, setAiLoading] = useState(false);

    const canGoStep2 = email && password && password.length >= 6;
    const canGoStep3 = gender && age && heightCm && weightKg;

    const handleNext = () => {
        if (step === 0 && canGoStep2) setStep(1);
        else if (step === 1 && canGoStep3) setStep(2);
        else if (step === 2) handleRegister();
    };

    const handleBack = () => {
        if (step > 0) setStep(step - 1);
    };

    const handleSkipMeasurements = () => {
        setSkipMeasurements(true);
        setChestCm("");
        setWaistCm("");
        setHipCm("");
        handleRegister();
    };

    const handleRegister = async () => {
        setLoading(true);
        setError("");
        try {
            const body: Record<string, unknown> = {
                email,
                password,
                full_name: fullName || undefined,
                gender,
                body_type: bodyType,
                age: parseInt(age),
                height_cm: parseFloat(heightCm),
                weight_kg: parseFloat(weightKg),
            };
            if (chestCm) body.chest_cm = parseFloat(chestCm);
            if (waistCm) body.waist_cm = parseFloat(waistCm);
            if (hipCm) body.hip_cm = parseFloat(hipCm);

            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Kayıt başarısız");
            }
            const data = await res.json();
            const token = data.access_token;
            localStorage.setItem("token", token);

            // Fetch profile
            const profRes = await fetch(`${API_URL}/api/users/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (profRes.ok) {
                const profile = await profRes.json();
                setBodyShape(profile.body_shape);
                setEstimatedData({
                    chest_cm: profile.chest_cm,
                    waist_cm: profile.waist_cm,
                    hip_cm: profile.hip_cm,
                });
            }

            setStep(3);

            // AI Analysis — sadece burada bir kere çağrılır, sonucu cache'lenir
            fetchAiAnalysis(token);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        } finally {
            setLoading(false);
        }
    };

    const fetchAiAnalysis = async (token: string) => {
        setAiLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/agent/body-analysis`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setAiAnalysis(data.analysis);
            }
        } catch {
            // AI analiz opsiyonel, hata olursa sessizce geç
        } finally {
            setAiLoading(false);
        }
    };

    const goToDashboard = () => {
        window.location.href = "/dashboard";
    };

    const shapeInfo = bodyShape ? BODY_SHAPES[bodyShape] : null;
    const btInfo = BODY_TYPES.find((b) => b.key === bodyType);

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative">
            {/* Background Orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-15 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-10 mesh-gradient-delayed" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
            </div>

            <div className="w-full max-w-md relative z-10 animate-reveal stagger-1">
                {/* Logo */}
                <div className="text-center mb-8">
                    <a href="/" className="inline-flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-xl animated-gradient flex items-center justify-center transition-transform group-hover:scale-110">
                            <span className="text-white font-bold">TY</span>
                        </div>
                        <span className="text-2xl font-bold text-[var(--color-text-primary)]">
                            Try<span className="gradient-text">OnYou</span>
                        </span>
                    </a>
                </div>

                <div className="glass-card p-8">
                    {step < 3 && <StepProgress current={step} total={3} />}

                    {/* ── STEP 0: Account Info ── */}
                    {step === 0 && (
                        <div className="animate-reveal">
                            <h1 className="text-2xl font-bold text-center mb-1">Hesap Oluştur</h1>
                            <p className="text-sm text-[var(--color-text-muted)] text-center mb-6">Ücretsiz hesabını oluştur ve denemeye başla</p>

                            {error && (
                                <div className="mb-4 p-3 rounded-xl text-sm text-red-300" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Ad Soyad</label>
                                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                                        placeholder="Emir Ali" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">E-posta</label>
                                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                                        className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                                        placeholder="ornek@email.com" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">Şifre</label>
                                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                                        className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                                        placeholder="Min. 6 karakter" />
                                </div>
                            </div>

                            <button onClick={handleNext} disabled={!canGoStep2}
                                className="w-full btn-primary btn-shimmer py-3.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed mt-6 inline-flex items-center justify-center gap-2">
                                Devam Et →
                            </button>
                        </div>
                    )}

                    {/* ── STEP 1: Body Basics + Body Type ── */}
                    {step === 1 && (
                        <div className="animate-reveal">
                            <h1 className="text-xl font-bold text-center mb-1">Vücut Bilgilerin</h1>
                            <p className="text-xs text-[var(--color-text-muted)] text-center mb-6">
                                Doğru beden önerisi için temel bilgilerini gir
                            </p>

                            {error && (
                                <div className="mb-4 p-3 rounded-xl text-sm text-red-300" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <GenderSelector value={gender} onChange={setGender} />
                                <BodyTypeSelector value={bodyType} onChange={setBodyType} />
                                <NumberInput label="Yaş" value={age} onChange={setAge} placeholder="25" unit="yaş" min={13} max={99} />
                                <div className="grid grid-cols-2 gap-3">
                                    <NumberInput label="Boy" value={heightCm} onChange={setHeightCm} placeholder="175" unit="cm" min={100} max={250} />
                                    <NumberInput label="Kilo" value={weightKg} onChange={setWeightKg} placeholder="70" unit="kg" min={30} max={300} />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button onClick={handleBack}
                                    className="flex-1 py-3 rounded-xl text-sm font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-white/5 transition-all">
                                    ← Geri
                                </button>
                                <button onClick={handleNext} disabled={!canGoStep3}
                                    className="flex-[2] btn-primary btn-shimmer py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2">
                                    Devam Et →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: Measurements (optional) ── */}
                    {step === 2 && (
                        <div className="animate-reveal">
                            <h1 className="text-xl font-bold text-center mb-1">Detaylı Ölçüler</h1>
                            <p className="text-xs text-[var(--color-text-muted)] text-center mb-6">
                                Daha hassas beden analizi için ölçülerini gir
                            </p>

                            {error && (
                                <div className="mb-4 p-3 rounded-xl text-sm text-red-300" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <NumberInput label="Göğüs Çevresi" value={chestCm} onChange={setChestCm} placeholder="95" unit="cm" min={50} max={200} />
                                <NumberInput label="Bel Çevresi" value={waistCm} onChange={setWaistCm} placeholder="80" unit="cm" min={40} max={200} />
                                <NumberInput label="Kalça Çevresi" value={hipCm} onChange={setHipCm} placeholder="95" unit="cm" min={50} max={200} />
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button onClick={handleBack}
                                    className="flex-1 py-3 rounded-xl text-sm font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-white/5 transition-all">
                                    ← Geri
                                </button>
                                <button onClick={handleNext} disabled={loading}
                                    className="flex-[2] btn-primary btn-shimmer py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 inline-flex items-center justify-center gap-2">
                                    {loading ? (
                                        <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Analiz ediliyor...</>
                                    ) : "Kayıt Ol & Analiz Et ✨"}
                                </button>
                            </div>

                            <button onClick={handleSkipMeasurements} disabled={loading}
                                className="w-full mt-3 py-2.5 rounded-xl text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary-light)] transition-all hover:bg-white/5">
                                Bilmiyorum — boy ve kiloma göre tahmin et →
                            </button>
                        </div>
                    )}

                    {/* ── STEP 3: Result + AI Analysis ── */}
                    {step === 3 && (
                        <div className="animate-reveal text-center">
                            <div className="text-5xl mb-4">{shapeInfo?.emoji || "✅"}</div>
                            <h1 className="text-2xl font-bold mb-2">
                                Hoş geldin{fullName ? `, ${fullName.split(" ")[0]}` : ""}!
                            </h1>

                            {/* Body Shape + Type Card */}
                            {shapeInfo && (
                                <div className="mt-5 p-5 rounded-2xl text-left" style={{ background: "rgba(108,60,225,0.08)", border: "1px solid rgba(108,60,225,0.15)" }}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <span className="text-3xl">{shapeInfo.emoji}</span>
                                        <div>
                                            <p className="font-bold text-[var(--color-text-primary)]">
                                                Vücut Şeklin: <span className="gradient-text">{shapeInfo.label}</span>
                                            </p>
                                            <p className="text-xs text-[var(--color-text-secondary)]">{shapeInfo.desc}</p>
                                        </div>
                                    </div>

                                    {btInfo && (
                                        <div className="flex items-center gap-2 mb-3 px-3 py-1.5 rounded-lg" style={{ background: "rgba(255,255,255,0.05)" }}>
                                            <span className="text-base">{btInfo.emoji}</span>
                                            <span className="text-xs text-[var(--color-text-secondary)]">Vücut Tipi: <span className="font-medium text-[var(--color-text-primary)]">{btInfo.label}</span></span>
                                        </div>
                                    )}

                                    {estimatedData && (
                                        <div className="grid grid-cols-3 gap-2 mt-3">
                                            {[
                                                { label: "Göğüs", val: estimatedData.chest_cm },
                                                { label: "Bel", val: estimatedData.waist_cm },
                                                { label: "Kalça", val: estimatedData.hip_cm },
                                            ].map((m) => (
                                                <div key={m.label} className="p-2.5 rounded-xl text-center" style={{ background: "rgba(255,255,255,0.05)" }}>
                                                    <p className="text-xs text-[var(--color-text-muted)]">{m.label}</p>
                                                    <p className="text-sm font-bold text-[var(--color-text-primary)]">{m.val} cm</p>
                                                    {skipMeasurements && <p className="text-[10px] text-[var(--color-primary-light)]">tahmini</p>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* AI Analysis */}
                            <div className="mt-4 p-4 rounded-2xl text-left" style={{ background: "rgba(255,107,157,0.06)", border: "1px solid rgba(255,107,157,0.12)" }}>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-base">🤖</span>
                                    <span className="text-sm font-semibold text-[var(--color-text-primary)]">AI Stil Danışmanı</span>
                                </div>
                                {aiLoading ? (
                                    <div className="flex items-center gap-2 py-3">
                                        <div className="flex gap-1">
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: "0ms" }} />
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: "150ms" }} />
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: "300ms" }} />
                                        </div>
                                        <span className="text-xs text-[var(--color-text-muted)]">Analiz ediliyor...</span>
                                    </div>
                                ) : aiAnalysis ? (
                                    <div className="text-xs text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-line">
                                        {aiAnalysis}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--color-text-muted)]">AI analiz yükleniyor...</p>
                                )}
                            </div>

                            <p className="text-xs text-[var(--color-text-muted)] mt-4 mb-5">
                                Ölçülerini istediğin zaman profil sayfasından düzenleyebilirsin.
                            </p>

                            <button onClick={goToDashboard}
                                className="w-full btn-primary btn-shimmer py-3.5 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2">
                                Keşfetmeye Başla 🚀
                            </button>
                        </div>
                    )}

                    {step === 0 && (
                        <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
                            Zaten hesabınız var mı?{" "}
                            <a href="/login" className="text-[var(--color-primary-light)] hover:underline font-medium">
                                Giriş yap
                            </a>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
