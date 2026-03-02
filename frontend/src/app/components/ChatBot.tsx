"use client";

import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:8000";

function getToken() {
    if (typeof window !== "undefined") return localStorage.getItem("token");
    return null;
}

interface Message {
    role: "user" | "assistant";
    content: string;
}

const SUGGESTIONS = [
    "Bana ne tarz kıyafetler yakışır?",
    "Düğün için ne giysem?",
    "Hangi beden almalıyım?",
    "Renk kombinleri öner",
];

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", content: "Merhaba! 👋 Ben Stilist, senin AI stil danışmanınım. Kıyafet, beden, renk kombini — ne sorarsan sor!" },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Dışarıdan açılabilmesi için custom event dinle
    useEffect(() => {
        const handler = () => setIsOpen(true);
        window.addEventListener("open-chatbot", handler);
        return () => window.removeEventListener("open-chatbot", handler);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (isOpen) inputRef.current?.focus();
    }, [isOpen]);

    const sendMessage = async (text?: string) => {
        const msg = text || input.trim();
        if (!msg || loading) return;

        const userMsg: Message = { role: "user", content: msg };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch(`${API_URL}/api/agent/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({
                    messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
            } else {
                setMessages((prev) => [...prev, { role: "assistant", content: "Bir hata oluştu, tekrar dene 😊" }]);
            }
        } catch {
            setMessages((prev) => [...prev, { role: "assistant", content: "Bağlantı hatası, tekrar dene." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
                style={{
                    background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                    boxShadow: "0 4px 20px rgba(108,60,225,0.4)",
                }}
            >
                {isOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM21 12c0 4.97-4.03 9-9 9a9.07 9.07 0 01-3.96-.9L3 21l.9-5.04A9.07 9.07 0 013 12c0-4.97 4.03-9 9-9s9 4.03 9 9z" />
                    </svg>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div
                    className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[500px] rounded-2xl overflow-hidden flex flex-col animate-reveal-scale"
                    style={{
                        background: "#1a1a2e",
                        border: "1px solid rgba(139,92,246,0.2)",
                        boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
                    }}
                >
                    {/* Header */}
                    <div
                        className="px-4 py-3 flex items-center gap-3"
                        style={{ background: "linear-gradient(135deg, rgba(108,60,225,0.15), rgba(255,107,157,0.1))" }}
                    >
                        <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(108,60,225,0.2)" }}>
                            <span className="text-lg">👗</span>
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-[var(--color-text-primary)]">Stilist AI</div>
                            <div className="text-[10px] text-[var(--color-text-muted)] flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                                Çevrimiçi
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ maxHeight: "320px" }}>
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div
                                    className="max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                                    style={{
                                        background: msg.role === "user"
                                            ? "linear-gradient(135deg, var(--color-primary), rgba(108,60,225,0.8))"
                                            : "var(--color-surface)",
                                        color: msg.role === "user" ? "white" : "var(--color-text-secondary)",
                                        borderBottomRightRadius: msg.role === "user" ? "4px" : "16px",
                                        borderBottomLeftRadius: msg.role === "user" ? "16px" : "4px",
                                    }}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="px-4 py-3 rounded-2xl text-xs" style={{ background: "var(--color-surface)" }}>
                                    <div className="flex gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: "0ms" }} />
                                        <span className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: "150ms" }} />
                                        <span className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: "300ms" }} />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Suggestions (only show when few messages) */}
                    {messages.length <= 2 && !loading && (
                        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                            {SUGGESTIONS.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => sendMessage(s)}
                                    className="px-2.5 py-1 rounded-full text-[10px] transition-all hover:scale-105"
                                    style={{
                                        background: "rgba(108,60,225,0.08)",
                                        color: "var(--color-primary-light)",
                                        border: "1px solid rgba(108,60,225,0.15)",
                                    }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="px-3 py-3 flex gap-2" style={{ borderTop: "1px solid var(--color-border)" }}>
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            placeholder="Stil danışmanına sor..."
                            disabled={loading}
                            className="flex-1 px-3.5 py-2.5 rounded-xl text-xs bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none placeholder:text-[var(--color-text-muted)]"
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={loading || !input.trim()}
                            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
                            style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
