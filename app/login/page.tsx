"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "تعذر تسجيل الدخول"); return; }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#064e33,#087f4f 60%,#0aa06a)", padding: 20 }}>
      <form onSubmit={submit} className="card" style={{ width: "min(420px,100%)" }}>
        <div className="logo" style={{ textAlign: "center" }}>إيجي<span> باي</span></div>
        <h1 style={{ textAlign: "center", margin: "10px 0 4px", fontSize: 24 }}>تسجيل الدخول</h1>
        <p className="muted" style={{ textAlign: "center", margin: 0 }}>لوحة تحكم Egypay للإدارة والوكلاء والتجار</p>
        <label>اسم المستخدم</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" autoComplete="username" required />
        <label>كلمة المرور</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required />
        {error && <div className="err">{error}</div>}
        <button className="btn" disabled={busy} style={{ width: "100%", marginTop: 22 }}>
          {busy ? "جارٍ الدخول..." : "دخول"}
        </button>
        <p className="muted" style={{ textAlign: "center", fontSize: 13, marginTop: 16, lineHeight: 1.8 }}>
          الدخول التجريبي: admin / admin123 — غيّرها من متغيرات البيئة ADMIN_USERNAME وADMIN_PASSWORD قبل التشغيل الفعلي.
        </p>
      </form>
    </main>
  );
}
