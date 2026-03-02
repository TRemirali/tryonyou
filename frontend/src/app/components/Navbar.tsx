"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}

const navLinks = [
    { href: "/dashboard", label: "Denemelerim", icon: "M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" },
    { href: "/wardrobe", label: "Gardrop", icon: "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" },
    { href: "/try-on", label: "Kıyafet Dene", icon: "M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" },
    { href: "/body-profile", label: "Beden Analizi", icon: "M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6ZM13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" },
];

interface UserMini {
    full_name: string | null;
    email: string;
}

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState<UserMini | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const pathname = usePathname();
    const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Check token and fetch user
    useEffect(() => {
        const token = getToken();
        if (!token) return;
        setIsLoggedIn(true);
        fetch(`${API_URL}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (data) setUser({ full_name: data.full_name, email: data.email }); })
            .catch(() => { });
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/";
    };

    const isActive = (href: string) => pathname === href;

    const initials = user?.full_name
        ? user.full_name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
        : user?.email?.[0]?.toUpperCase() || "?";

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 ${scrolled ? "border-[var(--color-border)]" : "border-transparent"
                }`}
            style={{
                background: scrolled ? "rgba(10,6,18,0.92)" : "rgba(10,6,18,0.7)",
                backdropFilter: scrolled ? "blur(24px)" : "blur(12px)",
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className={`flex items-center justify-between transition-all duration-500 ${scrolled ? "h-14" : "h-16"}`}>
                    {/* Logo */}
                    <a href="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-lg animated-gradient flex items-center justify-center transition-transform group-hover:scale-110 group-hover:shadow-lg">
                            <span className="text-white font-bold text-sm">TY</span>
                        </div>
                        <span className="text-xl font-bold text-[var(--color-text-primary)]">
                            Try<span className="gradient-text">OnYou</span>
                        </span>
                    </a>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 inline-flex items-center gap-2 ${isActive(link.href)
                                    ? "text-[var(--color-text-primary)] bg-[rgba(108,60,225,0.12)]"
                                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[rgba(108,60,225,0.06)]"
                                    }`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                                </svg>
                                {link.label}
                                {isActive(link.href) && (
                                    <span className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] rounded-full" />
                                )}
                            </a>
                        ))}
                    </div>

                    {/* Right side */}
                    <div className="hidden md:flex items-center gap-3">
                        {isLoggedIn ? (
                            <div ref={profileRef} className="relative">
                                <button
                                    onClick={() => setProfileOpen(!profileOpen)}
                                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all hover:bg-[rgba(108,60,225,0.08)]"
                                >
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "linear-gradient(-45deg, #6C3CE1, #A855F7, #FF6B9D)" }}>
                                        {initials}
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 text-[var(--color-text-muted)] transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </button>

                                {/* Dropdown */}
                                {profileOpen && (
                                    <div
                                        className="absolute right-0 mt-2 w-56 rounded-xl p-2 shadow-2xl"
                                        style={{
                                            background: "rgba(22, 17, 39, 0.98)",
                                            border: "1px solid rgba(108, 60, 225, 0.2)",
                                            backdropFilter: "blur(20px)",
                                            zIndex: 9999,
                                        }}
                                    >
                                        {/* User info */}
                                        <div className="px-3 py-2 mb-1">
                                            <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">{user?.full_name || "Kullanıcı"}</p>
                                            <p className="text-xs text-[var(--color-text-muted)] truncate">{user?.email || ""}</p>
                                        </div>
                                        <div className="h-px my-1" style={{ background: "rgba(108,60,225,0.15)" }} />

                                        <a
                                            href="/profile"
                                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[rgba(108,60,225,0.1)] transition-all"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0" />
                                            </svg>
                                            Profil Ayarları
                                        </a>
                                        <a
                                            href="/dashboard"
                                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[rgba(108,60,225,0.1)] transition-all"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                                            </svg>
                                            Denemelerim
                                        </a>

                                        <div className="h-px my-1" style={{ background: "rgba(108,60,225,0.15)" }} />

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-[rgba(239,68,68,0.08)] transition-all"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15" />
                                            </svg>
                                            Çıkış Yap
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <a href="/login" className="btn-primary btn-shimmer px-5 py-2 rounded-xl text-sm font-semibold text-white">
                                Giriş Yap
                            </a>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden text-[var(--color-text-primary)] p-1"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                            style={{ transform: menuOpen ? "rotate(90deg)" : "rotate(0)" }}>
                            {menuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden border-t border-[var(--color-border)] px-4 py-4 space-y-1" style={{ background: "rgba(10,6,18,0.97)" }}>
                    {/* User info on mobile */}
                    {isLoggedIn && (
                        <div className="px-4 py-2 mb-2">
                            <p className="text-sm font-medium text-[var(--color-text-primary)]">{user?.full_name || "Kullanıcı"}</p>
                            <p className="text-xs text-[var(--color-text-muted)]">{user?.email || ""}</p>
                        </div>
                    )}

                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${isActive(link.href)
                                ? "text-[var(--color-text-primary)] bg-[rgba(108,60,225,0.12)]"
                                : "text-[var(--color-text-secondary)] hover:text-white hover:bg-[rgba(108,60,225,0.06)]"
                                }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                            </svg>
                            {link.label}
                        </a>
                    ))}

                    {isLoggedIn && (
                        <>
                            <a href="/profile" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[var(--color-text-secondary)] hover:text-white hover:bg-[rgba(108,60,225,0.06)] transition-all">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0" />
                                </svg>
                                Profil Ayarları
                            </a>

                            <div className="pt-2 border-t border-[var(--color-border)] mt-2">
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-[rgba(239,68,68,0.08)]"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15" />
                                    </svg>
                                    Çıkış Yap
                                </button>
                            </div>
                        </>
                    )}

                    {!isLoggedIn && (
                        <a href="/login" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[var(--color-primary-light)] font-medium">
                            Giriş Yap
                        </a>
                    )}
                </div>
            )}
        </nav>
    );
}
