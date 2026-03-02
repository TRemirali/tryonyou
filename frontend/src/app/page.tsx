"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ──────────────────── SCROLL REVEAL HOOK ──────────────────── */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

/* ──────────────────── ICONS ──────────────────── */
const IconCamera = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
  </svg>
);

const IconShirt = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
  </svg>
);

const IconSparkles = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
  </svg>
);

const IconCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
  </svg>
);

const IconArrowRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
  </svg>
);

const IconMenu = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
);

const IconClose = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

const IconRuler = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5-3L16.5 18m0 0L12 13.5m4.5 4.5V4.5" />
  </svg>
);

const IconShare = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
  </svg>
);

const IconBolt = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
  </svg>
);

/* ──────────────────── SPARKLE PARTICLES ──────────────────── */
function SparkleParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="sparkle absolute"
          style={{
            left: `${15 + i * 14}%`,
            top: `${20 + (i % 3) * 25}%`,
            width: `${3 + (i % 3)}px`,
            height: `${3 + (i % 3)}px`,
            borderRadius: '50%',
            background: i % 2 === 0 ? 'var(--color-primary-light)' : 'var(--color-accent)',
            filter: `blur(${i % 2}px)`,
          }}
        />
      ))}
    </div>
  );
}

/* ──────────────────── ANIMATED COUNTER ──────────────────── */
function AnimatedStat({ value, label }: { value: string; label: string }) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`text-center ${isVisible ? 'animate-reveal' : 'opacity-0'}`}>
      <div className="text-2xl sm:text-3xl font-bold gradient-text">{value}</div>
      <div className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-1">{label}</div>
    </div>
  );
}

/* ──────────────────── NAVBAR ──────────────────── */
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("token")) {
      setIsLoggedIn(true);
    }
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 ${scrolled ? "border-[var(--color-border)]" : "border-transparent"
        }`}
      style={{
        background: scrolled ? "rgba(10,6,18,0.9)" : "rgba(10,6,18,0.5)",
        backdropFilter: scrolled ? "blur(24px)" : "blur(12px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between transition-all duration-500 ${scrolled ? "h-14" : "h-16"}`}>
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg animated-gradient flex items-center justify-center transition-transform group-hover:scale-110">
              <span className="text-white font-bold text-sm">TY</span>
            </div>
            <span className="text-xl font-bold text-[var(--color-text-primary)]">
              Try<span className="gradient-text">OnYou</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            {["Özellikler", "Nasıl Çalışır", "Fiyatlandırma"].map((item, i) => (
              <a
                key={i}
                href={`#${["features", "how-it-works", "pricing"][i]}`}
                className="relative text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors text-sm font-medium group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] transition-all duration-300 group-hover:w-full rounded-full" />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <a href="/dashboard" className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors px-3 py-2">
                  Denemelerim
                </a>
                <a href="/try-on" className="btn-primary btn-shimmer px-5 py-2.5 rounded-xl text-sm font-semibold text-white">
                  Kıyafet Dene
                </a>
              </>
            ) : (
              <>
                <a href="/login" className="btn-secondary px-4 py-2 rounded-xl text-sm font-medium text-[var(--color-text-primary)]">
                  Giriş Yap
                </a>
                <a href="/register" className="btn-primary btn-shimmer px-5 py-2.5 rounded-xl text-sm font-semibold text-white">
                  Ücretsiz Başla
                </a>
              </>
            )}
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-[var(--color-text-primary)]">
            {menuOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] px-4 py-4 space-y-3 animate-reveal-scale" style={{ background: "rgba(10,6,18,0.95)" }}>
          <a href="#features" className="block text-[var(--color-text-secondary)] hover:text-white py-2 text-sm">Özellikler</a>
          <a href="#how-it-works" className="block text-[var(--color-text-secondary)] hover:text-white py-2 text-sm">Nasıl Çalışır</a>
          <a href="#pricing" className="block text-[var(--color-text-secondary)] hover:text-white py-2 text-sm">Fiyatlandırma</a>
          <div className="flex gap-3 pt-2">
            {isLoggedIn ? (
              <>
                <a href="/dashboard" className="btn-secondary px-4 py-2 rounded-xl text-sm font-medium text-white flex-1 text-center">Denemelerim</a>
                <a href="/try-on" className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex-1 text-center">Kıyafet Dene</a>
              </>
            ) : (
              <>
                <a href="/login" className="btn-secondary px-4 py-2 rounded-xl text-sm font-medium text-white flex-1 text-center">Giriş Yap</a>
                <a href="/register" className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex-1 text-center">Ücretsiz Başla</a>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

/* ──────────────────── HERO ──────────────────── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated mesh gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-20 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full opacity-12 mesh-gradient-delayed" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full opacity-8 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-gradient-mid) 0%, transparent 60%)" }} />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "80px 80px" }} />
      </div>

      <SparkleParticles />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-sm font-medium text-[var(--color-primary-light)] animate-reveal stagger-1" style={{ background: "rgba(108,60,225,0.1)", border: "1px solid rgba(108,60,225,0.2)" }}>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-success)] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-success)]" />
          </span>
          Yapay Zeka Destekli Sanal Deneme
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight mb-6 animate-reveal stagger-2">
          Kıyafetleri Almadan<br />
          <span className="gradient-text">Üzerinde Dene</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-[var(--color-text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed animate-reveal stagger-3">
          Fotoğrafını yükle, istediğin kıyafeti seç, yapay zeka ile
          <strong className="text-[var(--color-text-primary)]"> saniyeler içinde</strong> üzerinde gör.
          Beden hatalarına son!
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-reveal stagger-4">
          <a href="/register" className="btn-primary btn-shimmer px-8 py-4 rounded-2xl text-base font-semibold text-white inline-flex items-center gap-2 w-full sm:w-auto justify-center">
            Hemen Dene — Ücretsiz
            <IconArrowRight />
          </a>
          <a href="#how-it-works" className="btn-secondary px-8 py-4 rounded-2xl text-base font-medium text-[var(--color-text-primary)] inline-flex items-center gap-2 w-full sm:w-auto justify-center">
            Nasıl Çalışır?
          </a>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 animate-reveal stagger-5">
          <AnimatedStat value="< 30sn" label="İşlem Süresi" />
          <AnimatedStat value="%100" label="Ücretsiz" />
          <AnimatedStat value="AI" label="Destekli" />
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── FEATURES ──────────────────── */
const features = [
  { icon: <IconSparkles />, title: "AI Sanal Deneme", desc: "IDM-VTON teknolojisi ile kıyafetleri gerçekçi şekilde üzerinde gör.", color: "var(--color-primary)" },
  { icon: <IconRuler />, title: "Beden Tavsiyesi", desc: "Boy, kilo ve ölçülerine göre doğru bedeni otomatik öğren.", color: "var(--color-accent)" },
  { icon: <IconBolt />, title: "AI Stil Danışmanı", desc: "Chatbot ile kıyafet, kombin ve stil tavsiyesi al — sana özel.", color: "#f472b6" },
  { icon: <IconShirt />, title: "Kombin Oluştur", desc: "Üst ve alt giyimleri birleştirip tam kombinler dene.", color: "var(--color-gradient-mid)" },
  { icon: <IconShare />, title: "Paylaş & Karşılaştır", desc: "Deneme sonuçlarını kaydet, arkadaşlarınla paylaş.", color: "var(--color-success)" },
  { icon: <IconCamera />, title: "Herhangi Bir Kıyafet", desc: "İstediğin siteden kıyafet görselini yükle veya URL yapıştır.", color: "#38BDF8" },
];

function FeatureCard({ icon, title, desc, color, index }: { icon: React.ReactNode; title: string; desc: string; color: string; index: number }) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`glass-card gradient-border p-6 group cursor-default ${isVisible ? `animate-reveal stagger-${index + 1}` : 'opacity-0'}`}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg"
        style={{ background: `${color}12`, color, boxShadow: `0 0 0 0 ${color}00` }}
        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 24px ${color}30`; }}
        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = `0 0 0 0 ${color}00`; }}
      >
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{desc}</p>
    </div>
  );
}

function Features() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="features" className="py-24 sm:py-32 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className={`text-center mb-16 ${isVisible ? 'animate-reveal' : 'opacity-0'}`}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Neden <span className="gradient-text">TryOnYou</span>?
          </h2>
          <p className="text-[var(--color-text-secondary)] max-w-xl mx-auto">
            Online alışverişi tamamen değiştiren özellikler
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <FeatureCard key={i} {...f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── HOW IT WORKS ──────────────────── */
const steps = [
  { step: "01", title: "Fotoğrafını Yükle", desc: "Tam boy bir fotoğrafını yükle. AI vücut pozunu ve ölçülerini otomatik algılayacak.", icon: <IconCamera />, color: "var(--color-primary)" },
  { step: "02", title: "Kıyafeti Seç", desc: "Denemek istediğin kıyafet görselini yükle veya e-ticaret sitesinden URL yapıştır.", icon: <IconShirt />, color: "var(--color-accent)" },
  { step: "03", title: "Sonucu Gör", desc: "Yapay zeka kıyafeti sana giydirsin! Sonucu kaydet, paylaş veya kombin yap.", icon: <IconSparkles />, color: "var(--color-success)" },
];

function HowItWorks() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="how-it-works" className="py-24 sm:py-32 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className={`text-center mb-16 ${isVisible ? 'animate-reveal' : 'opacity-0'}`}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Nasıl <span className="gradient-text">Çalışır</span>?
          </h2>
          <p className="text-[var(--color-text-secondary)] max-w-xl mx-auto">
            3 basit adımda kıyafetleri sanal olarak dene
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-24 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-accent)] to-[var(--color-success)] opacity-20" />

          {steps.map((s, i) => {
            const stepReveal = useScrollReveal<HTMLDivElement>();
            return (
              <div ref={stepReveal.ref} key={i} className={`relative text-center group ${stepReveal.isVisible ? `animate-reveal stagger-${i + 1}` : 'opacity-0'}`}>
                <div className="relative inline-block mb-6">
                  <div
                    className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto transition-all duration-500 group-hover:scale-110"
                    style={{ background: `${s.color}10`, border: `2px solid ${s.color}25`, color: s.color }}
                  >
                    {s.icon}
                  </div>
                  <span
                    className="absolute -top-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-lg"
                    style={{ background: s.color }}
                  >
                    {s.step}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-3">{s.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed max-w-xs mx-auto">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── PRICING ──────────────────── */
function Pricing() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="pricing" className="py-24 sm:py-32 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className={`text-center mb-16 ${isVisible ? 'animate-reveal' : 'opacity-0'}`}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4"><span className="gradient-text">Fiyatlandırma</span></h2>
          <p className="text-[var(--color-text-secondary)] max-w-xl mx-auto">
            Başlamak tamamen ücretsiz. Daha fazlası için premium&apos;a geç.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free */}
          <div className="glass-card p-8 flex flex-col transition-transform duration-300 hover:scale-[1.02]">
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">Ücretsiz</h3>
            <div className="flex items-end gap-1 mb-6">
              <span className="text-4xl font-bold text-[var(--color-text-primary)]">₺0</span>
              <span className="text-[var(--color-text-muted)] text-sm mb-1">/ay</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {["Aylık 5 deneme hakkı", "Temel beden tavsiyesi", "Sonuçları kaydetme", "Tek kıyafet türü (üst giyim)"].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  <span className="text-[var(--color-success)]"><IconCheck /></span> {f}
                </li>
              ))}
            </ul>
            <a href="/register" className="btn-secondary px-6 py-3 rounded-xl text-center text-sm font-medium text-[var(--color-text-primary)]">
              Ücretsiz Başla
            </a>
          </div>

          {/* Premium */}
          <div className="relative glass-card gradient-border p-8 flex flex-col transition-transform duration-300 hover:scale-[1.02]" style={{ border: "1px solid rgba(108,60,225,0.3)" }}>
            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full text-xs font-bold text-white animated-gradient">
              POPÜLER
            </div>
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">Premium</h3>
            <div className="flex items-end gap-1 mb-6">
              <span className="text-4xl font-bold gradient-text">₺49</span>
              <span className="text-[var(--color-text-muted)] text-sm mb-1">/ay</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {["Sınırsız deneme", "Gelişmiş beden tavsiyesi", "Kombin oluşturma", "Tüm kıyafet türleri", "Öncelikli işlem kuyruğu", "URL ile kıyafet çekme"].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  <span className="text-[var(--color-primary-light)]"><IconCheck /></span> {f}
                </li>
              ))}
            </ul>
            <a href="/register" className="btn-primary btn-shimmer px-6 py-3 rounded-xl text-center text-sm font-semibold text-white">
              Premium&apos;a Geç
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── CTA ──────────────────── */
function CTA() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section className="py-24 sm:py-32 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          className={`glass-card p-10 sm:p-16 text-center relative overflow-hidden ${isVisible ? 'animate-reveal' : 'opacity-0'}`}
        >
          <div className="absolute inset-0 opacity-8 mesh-gradient" style={{ background: "radial-gradient(ellipse at center, var(--color-primary), transparent 70%)" }} />

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Alışverişe <span className="gradient-text">Yeni Bir Boyut</span> Kat
            </h2>
            <p className="text-[var(--color-text-secondary)] mb-8 max-w-lg mx-auto">
              Hemen ücretsiz hesabını oluştur ve kıyafetleri sanal olarak denemeye başla. Beden hatalarına son!
            </p>
            <a href="/register" className="btn-primary btn-shimmer px-10 py-4 rounded-2xl text-base font-semibold text-white inline-flex items-center gap-2">
              Ücretsiz Hesap Oluştur
              <IconArrowRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── FOOTER ──────────────────── */
function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg animated-gradient flex items-center justify-center">
              <span className="text-white font-bold text-xs">TY</span>
            </div>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">
              Try<span className="gradient-text">OnYou</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[var(--color-text-muted)]">
            <a href="#" className="hover:text-[var(--color-text-primary)] transition-colors">Gizlilik</a>
            <a href="#" className="hover:text-[var(--color-text-primary)] transition-colors">Kullanım Şartları</a>
            <a href="#" className="hover:text-[var(--color-text-primary)] transition-colors">İletişim</a>
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            © 2026 TryOnYou. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ──────────────────── MAIN PAGE ──────────────────── */
export default function HomePage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}
