"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Row = Record<string, string>;
type Section =
  | "dashboard" | "info" | "reports" | "search" | "agents" | "distributors"
  | "merchants" | "users" | "permissions" | "transactions" | "logs" | "errors" | "backup";

const MENU: { id: Section; label: string; icon: string }[] = [
  { id: "dashboard", label: "لوحة التحكم", icon: "🏠" },
  { id: "info", label: "لوحة المعلومات", icon: "📊" },
  { id: "reports", label: "التقارير", icon: "📈" },
  { id: "search", label: "البحث", icon: "🔍" },
  { id: "agents", label: "إضافة وكلاء", icon: "🧑‍💼" },
  { id: "distributors", label: "إضافة موزعين", icon: "🚚" },
  { id: "merchants", label: "إضافة تجار", icon: "🏪" },
  { id: "users", label: "إضافة مستخدمين", icon: "👥" },
  { id: "permissions", label: "الصلاحيات", icon: "🔐" },
  { id: "transactions", label: "سجل العمليات", icon: "🧾" },
  { id: "logs", label: "سجل اللوج", icon: "📜" },
  { id: "errors", label: "سجل الأخطاء", icon: "⚠️" },
  { id: "backup", label: "النسخة الاحتياطية وقاعدة البيانات", icon: "💾" },
];

const seed: Record<string, Row[]> = {
  agents: [
    { name: "وكيل القاهرة الرئيسي", phone: "01001234567", city: "القاهرة", balance: "50000", status: "نشط" },
    { name: "وكيل الجيزة", phone: "01112345678", city: "الجيزة", balance: "32000", status: "نشط" },
  ],
  distributors: [
    { name: "موزع الدلتا", phone: "01223456789", city: "المنصورة", balance: "80000", status: "نشط" },
  ],
  merchants: [
    { name: "متجر النور", phone: "01098765432", city: "الإسكندرية", balance: "12500", status: "نشط" },
  ],
  users: [
    { name: "مدير النظام", phone: "01000000000", role: "مدير عام", status: "نشط" },
    { name: "مشرف العمليات", phone: "01011112222", role: "مشرف", status: "نشط" },
  ],
  transactions: [
    { ref: "TX-1001", service: "شحن Vodafone", identifier: "01001234567", amount: "100", fee: "2", status: "ناجحة", time: "اليوم 10:15" },
    { ref: "TX-1002", service: "فاتورة كهرباء", identifier: "123456789", amount: "450", fee: "5", status: "ناجحة", time: "اليوم 10:40" },
    { ref: "TX-1003", service: "إنترنت WE", identifier: "0234567890", amount: "300", fee: "3", status: "قيد التنفيذ", time: "اليوم 11:05" },
  ],
  logs: [
    { time: "اليوم 09:00", user: "admin", action: "تسجيل دخول ناجح" },
    { time: "اليوم 09:20", user: "admin", action: "إضافة وكيل جديد" },
    { time: "اليوم 10:15", user: "النظام", action: "تنفيذ عملية TX-1001" },
  ],
  errors: [
    { time: "أمس 22:10", code: "PROVIDER_TIMEOUT", message: "انتهت مهلة مزود الخدمة، أعيدت المحاولة تلقائيًا", status: "تمت المعالجة" },
  ],
};

const PERMISSIONS = ["عرض لوحة التحكم", "إدارة الوكلاء", "إدارة الموزعين", "إدارة التجار", "إدارة المستخدمين", "التقارير", "النسخ الاحتياطي", "رفع قاعدة البيانات"];
const ROLES = ["مدير عام", "مشرف", "محاسب", "دعم فني", "وكيل", "تاجر"];

export default function AdminPage() {
  const router = useRouter();
  const [section, setSection] = useState<Section>("dashboard");
  const [data, setData] = useState(seed);
  const [userName, setUserName] = useState("مدير النظام");
  const [showNotifs, setShowNotifs] = useState(false);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<Row>({});
  const [perms, setPerms] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PERMISSIONS.map((p) => [p, true])));
  const [backupMsg, setBackupMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const m = document.cookie.match(/egypay_user=([^;]+)/);
    if (m) setUserName(decodeURIComponent(m[1]));
    try {
      const saved = localStorage.getItem("egypay-admin-data");
      if (saved) setData({ ...seed, ...JSON.parse(saved) });
    } catch {}
  }, []);

  function save(next: Record<string, Row[]>) {
    setData(next);
    try { localStorage.setItem("egypay-admin-data", JSON.stringify(next)); } catch {}
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const notifs = [
    "عملية جديدة TX-1003 قيد التنفيذ",
    "رصيد وكيل الجيزة أقل من 35,000 جنيه",
    "اكتملت النسخة الاحتياطية اليومية",
  ];

  const stats = [
    { label: "عمليات اليوم", value: String(data.transactions.length + 124), icon: "🧾" },
    { label: "إجمالي التحصيل اليوم", value: "48,250 جنيه", icon: "💰" },
    { label: "الوكلاء", value: String(data.agents.length), icon: "🧑‍💼" },
    { label: "الموزعون", value: String(data.distributors.length), icon: "🚚" },
    { label: "التجار", value: String(data.merchants.length), icon: "🏪" },
    { label: "المستخدمون", value: String(data.users.length), icon: "👥" },
  ];

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim();
    const out: { type: string; text: string }[] = [];
    const labels: Record<string, string> = { agents: "وكيل", distributors: "موزع", merchants: "تاجر", users: "مستخدم", transactions: "عملية" };
    for (const [key, rows] of Object.entries(data)) {
      if (!labels[key]) continue;
      for (const r of rows) {
        const text = Object.values(r).join(" — ");
        if (text.includes(q)) out.push({ type: labels[key], text });
      }
    }
    return out;
  }, [query, data]);

  function addRow(key: string, fields: string[]) {
    if (!form.name?.trim()) return;
    const row: Row = {};
    for (const f of fields) row[f] = form[f] || "";
    row.status = row.status || "نشط";
    const next = { ...data, [key]: [row, ...data[key]],
      logs: [{ time: "الآن", user: "admin", action: `إضافة: ${form.name}` }, ...data.logs] };
    save(next);
    setForm({});
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify({ app: "egypay", exportedAt: new Date().toISOString(), data }, null, 2)],
      { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `egypay-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setBackupMsg("تم تنزيل النسخة الاحتياطية بنجاح ✅");
  }

  async function uploadDatabase(file: File) {
    const text = await file.text();
    if (file.name.endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        const incoming = parsed.data || parsed;
        const merged = { ...data };
        let count = 0;
        for (const k of Object.keys(seed)) {
          if (Array.isArray(incoming[k])) { merged[k] = incoming[k]; count += incoming[k].length; }
        }
        save(merged);
        setBackupMsg(`تم استيراد قاعدة البيانات من ${file.name}: ${count} سجل ✅`);
        return;
      } catch {
        setBackupMsg("الملف JSON غير صالح، لم يتم الاستيراد ❌");
        return;
      }
    }
    const lines = text.split("\n").filter((l) => l.trim()).length;
    setBackupMsg(`تم رفع ملف قاعدة البيانات ${file.name} (${lines} سطر). تنفيذ ملفات SQL يتم على Neon مباشرة بعد ربط DATABASE_URL.`);
  }

  const table = (rows: Row[], cols: [string, string][]) => (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
        <thead>
          <tr>{cols.map(([k, label]) => (
            <th key={k} style={{ textAlign: "right", padding: "10px 8px", borderBottom: "2px solid #e2eae5", color: "#40534a" }}>{label}</th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{cols.map(([k]) => (
              <td key={k} style={{ padding: "10px 8px", borderBottom: "1px solid #eef3f0" }}>{r[k] || "—"}</td>
            ))}</tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={cols.length} className="muted" style={{ padding: 16 }}>لا توجد بيانات بعد</td></tr>}
        </tbody>
      </table>
    </div>
  );

  const addForm = (key: string, title: string, fields: [string, string, string?][]) => (
    <>
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
          {fields.map(([f, label, type]) => (
            <div key={f}>
              <label style={{ marginTop: 0 }}>{label}</label>
              {f === "role" ? (
                <select value={form[f] || ROLES[2]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              ) : (
                <input type={type || "text"} value={form[f] || ""} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
              )}
            </div>
          ))}
        </div>
        <button className="btn" style={{ marginTop: 18 }} onClick={() => addRow(key, fields.map(([f]) => f))}>
          + إضافة
        </button>
      </div>
      <div className="card">
        {table(data[key], fields.map(([f, label]) => [f, label] as [string, string]).concat([["status", "الحالة"]]))}
      </div>
    </>
  );

  const week = [42, 58, 51, 73, 66, 89, 95];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: 262, flexShrink: 0, background: "linear-gradient(180deg,#064e33,#043d28)", color: "#fff", padding: "22px 14px", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div style={{ fontSize: 26, fontWeight: 900, padding: "0 10px 18px" }}>إيجي<span style={{ color: "#f2a900" }}> باي</span></div>
        <nav style={{ display: "grid", gap: 4 }}>
          {MENU.map((m) => (
            <button key={m.id} onClick={() => setSection(m.id)}
              style={{
                textAlign: "right", border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 15,
                padding: "11px 12px", borderRadius: 12, fontWeight: section === m.id ? 900 : 600,
                background: section === m.id ? "rgba(255,255,255,.16)" : "transparent", color: "#fff",
              }}>
              {m.icon} {m.label}
            </button>
          ))}
        </nav>
      </aside>

      <div style={{ flex: 1, minWidth: 0 }}>
        <header style={{ position: "sticky", top: 0, zIndex: 10, background: "rgba(255,255,255,.94)", backdropFilter: "blur(10px)", borderBottom: "1px solid #e2eae5", padding: "14px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
          <h1 style={{ margin: 0, fontSize: 22 }}>{MENU.find((m) => m.id === section)?.label}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
            <button onClick={() => setShowNotifs(!showNotifs)} aria-label="الإشعارات"
              style={{ border: 0, background: "#eef3f0", borderRadius: 12, padding: "9px 13px", cursor: "pointer", fontSize: 17 }}>
              🔔<span className="badge" style={{ marginInlineStart: 6 }}>{notifs.length}</span>
            </button>
            {showNotifs && (
              <div className="card" style={{ position: "absolute", top: 52, insetInlineEnd: 120, width: 300, zIndex: 20, padding: 16 }}>
                <strong>الإشعارات</strong>
                {notifs.map((n, i) => <div key={i} className="tx"><span>{n}</span></div>)}
              </div>
            )}
            <span style={{ fontWeight: 900 }}>👤 {userName}</span>
            <button className="btn" onClick={logout} style={{ background: "#b3261e", padding: "10px 16px" }}>تسجيل الخروج</button>
          </div>
        </header>

        <main style={{ padding: 26, maxWidth: 1180, margin: "auto" }}>
          {section === "dashboard" && (
            <>
              <div className="cats" style={{ marginTop: 0 }}>
                {stats.map((s) => (
                  <div key={s.label} className="card" style={{ padding: 20 }}>
                    <div style={{ fontSize: 28 }}>{s.icon}</div>
                    <div className="balance" style={{ fontSize: 28 }}>{s.value}</div>
                    <div className="muted">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>أحدث العمليات</h3>
                {table(data.transactions, [["ref", "المرجع"], ["service", "الخدمة"], ["identifier", "الرقم"], ["amount", "المبلغ"], ["fee", "الرسوم"], ["status", "الحالة"], ["time", "الوقت"]])}
              </div>
            </>
          )}

          {section === "info" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>معلومات النظام</h3>
              {[["اسم المشروع", "Egypay — إيجي باي"], ["الاستضافة", "Vercel (فرونت + باك)"], ["قاعدة البيانات", "Neon PostgreSQL — مشروع Egypay"],
                ["المستودع", "github.com/emcstore/Epay"], ["مزود الدفع", "تجريبي mock — بانتظار تعاقد مجمّع مرخص"],
                ["حالة قاعدة البيانات", "وضع تجريبي حتى ضبط DATABASE_URL"], ["العملة", "الجنيه المصري EGP"]].map(([k, v]) => (
                <div key={k} className="row"><strong>{k}</strong><span>{v}</span></div>
              ))}
            </div>
          )}

          {section === "reports" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ marginTop: 0 }}>عمليات آخر 7 أيام</h3>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 180, paddingTop: 10 }}>
                  {week.map((v, i) => (
                    <div key={i} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ background: "linear-gradient(180deg,#0aa06a,#087f4f)", borderRadius: "10px 10px 0 0", height: `${v * 1.5}px` }} />
                      <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>ملخص مالي</h3>
                {[["إجمالي التحصيل (اليوم)", "48,250 جنيه"], ["إجمالي الرسوم (اليوم)", "1,930 جنيه"],
                  ["نسبة نجاح العمليات", "98.6%"], ["عمليات قيد التنفيذ", "3"]].map(([k, v]) => (
                  <div key={k} className="row"><span>{k}</span><strong>{v}</strong></div>
                ))}
              </div>
            </>
          )}

          {section === "search" && (
            <div className="card">
              <label style={{ marginTop: 0 }}>ابحث برقم موبايل أو اسم أو رقم مرجعي</label>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="مثال: 0100 أو TX-1001" />
              <div style={{ marginTop: 16 }}>
                {searchResults.map((r, i) => (
                  <div key={i} className="tx"><span>{r.text}</span><span className="badge">{r.type}</span></div>
                ))}
                {query && searchResults.length === 0 && <p className="muted">لا توجد نتائج مطابقة</p>}
              </div>
            </div>
          )}

          {section === "agents" && addForm("agents", "إضافة وكيل جديد", [["name", "اسم الوكيل"], ["phone", "رقم الموبايل"], ["city", "المحافظة / المدينة"], ["balance", "الرصيد الافتتاحي", "number"]])}
          {section === "distributors" && addForm("distributors", "إضافة موزع جديد", [["name", "اسم الموزع"], ["phone", "رقم الموبايل"], ["city", "المحافظة / المدينة"], ["balance", "الرصيد الافتتاحي", "number"]])}
          {section === "merchants" && addForm("merchants", "إضافة تاجر جديد", [["name", "اسم التاجر / المتجر"], ["phone", "رقم الموبايل"], ["city", "المحافظة / المدينة"], ["balance", "الرصيد الافتتاحي", "number"]])}
          {section === "users" && addForm("users", "إضافة مستخدم جديد", [["name", "الاسم"], ["phone", "رقم الموبايل"], ["role", "الدور"]])}

          {section === "permissions" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>صلاحيات الدور الحالي ({userName})</h3>
              {PERMISSIONS.map((p) => (
                <div key={p} className="row">
                  <span>{p}</span>
                  <button className="btn" style={{ padding: "7px 16px", background: perms[p] ? "#087f4f" : "#98a8a0" }}
                    onClick={() => setPerms({ ...perms, [p]: !perms[p] })}>
                    {perms[p] ? "مفعّلة" : "معطّلة"}
                  </button>
                </div>
              ))}
              <p className="muted" style={{ lineHeight: 1.9 }}>الصلاحيات هنا للعرض والتحكم في الواجهة؛ التطبيق الفعلي على الخادم يتم مع ربط قاعدة البيانات وحسابات المستخدمين.</p>
            </div>
          )}

          {section === "transactions" && (
            <div className="card">
              {table(data.transactions, [["ref", "المرجع"], ["service", "الخدمة"], ["identifier", "الرقم"], ["amount", "المبلغ"], ["fee", "الرسوم"], ["status", "الحالة"], ["time", "الوقت"]])}
            </div>
          )}
          {section === "logs" && (
            <div className="card">{table(data.logs, [["time", "الوقت"], ["user", "المستخدم"], ["action", "الإجراء"]])}</div>
          )}
          {section === "errors" && (
            <div className="card">{table(data.errors, [["time", "الوقت"], ["code", "الكود"], ["message", "الرسالة"], ["status", "الحالة"]])}</div>
          )}

          {section === "backup" && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ marginTop: 0 }}>نسخة احتياطية</h3>
                <p className="muted" style={{ lineHeight: 1.9 }}>تنزيل نسخة JSON من بيانات اللوحة الحالية (وكلاء، موزعون، تجار، مستخدمون، عمليات، سجلات).</p>
                <button className="btn" onClick={downloadBackup}>⬇️ تنزيل نسخة احتياطية</button>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>رفع / استيراد قاعدة بيانات</h3>
                <p className="muted" style={{ lineHeight: 1.9 }}>
                  ارفع ملف JSON (نسخة احتياطية سابقة) لاستيراده فورًا، أو ملف SQL لرفعه تمهيدًا لتنفيذه على Neon بعد ربط DATABASE_URL.
                </p>
                <input ref={fileRef} type="file" accept=".json,.sql" style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadDatabase(f); }} />
                <button className="btn" onClick={() => fileRef.current?.click()}>⬆️ رفع قاعدة بيانات</button>
                {backupMsg && <div className="ok">{backupMsg}</div>}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
