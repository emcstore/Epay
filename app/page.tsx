"use client";
import { useMemo, useState } from "react";
import { CATEGORIES, SERVICES, calcFee } from "@/lib/services-data";

type Tx={id:string;serviceName:string;identifier:string;total:number;status:string;providerRef:string;demo?:boolean};
const egp=(n:number)=>n.toLocaleString("ar-EG",{minimumFractionDigits:2})+" ج.م";

export default function Home(){
  const [cat,setCat]=useState("telecom");
  const services=useMemo(()=>SERVICES.filter(s=>s.category===cat),[cat]);
  const [code,setCode]=useState("we-topup");
  const service=SERVICES.find(s=>s.code===code)??services[0];
  const [identifier,setIdentifier]=useState("");
  const [amount,setAmount]=useState(100);
  const [loading,setLoading]=useState(false);
  const [msg,setMsg]=useState(""); const [err,setErr]=useState("");
  const [txs,setTxs]=useState<Tx[]>([]);
  const fee=service?calcFee(service,amount||0):0;

  function pickCat(id:string){setCat(id);const first=SERVICES.find(s=>s.category===id);if(first)setCode(first.code);}
  async function pay(){
    setErr("");setMsg("");
    if(identifier.trim().length<5){setErr("ادخل الرقم المطلوب بشكل صحيح");return;}
    if(!amount||amount<=0){setErr("ادخل مبلغًا صحيحًا");return;}
    setLoading(true);
    try{
      const r=await fetch("/api/transactions",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({serviceCode:service.code,identifier:identifier.trim(),amount,idempotencyKey:crypto.randomUUID()})});
      const data=await r.json();
      if(!r.ok) throw new Error(data.error||"حدث خطأ");
      setMsg(data.message+" — الرقم المرجعي: "+data.transaction.providerRef);
      setTxs(t=>[data.transaction,...t]);
    }catch(e:any){setErr(e.message||"تعذر تنفيذ العملية");}
    setLoading(false);
  }
  return <>
    <header className="top"><div className="wrap nav">
      <div className="logo">مصر <span>باي</span></div>
      <nav className="links"><a href="#services">الخدمات</a><a href="#pay">ادفع فاتورة</a><a href="#merchants">للتجار</a><a href="/login">دخول الإدارة</a></nav>
      <button className="btn" onClick={()=>document.getElementById("pay")?.scrollIntoView({behavior:"smooth"})}>ابدأ الدفع</button>
    </div></header>

    <section className="hero"><div className="wrap">
      <h1>كل مدفوعاتك في مصر<br/>من مكان واحد</h1>
      <p>شحن رصيد WE وVodafone وOrange وEtisalat، سداد فواتير الكهرباء والمياه والغاز والإنترنت، مصروفات التعليم، والدفع بالرقم المرجعي — بسرعة وأمان.</p>
    </div></section>

    <main className="wrap">
      <div className="grid">
        <section className="card" id="pay">
          <h2 style={{marginTop:0}}>تنفيذ عملية دفع</h2>
          <label>الخدمة</label>
          <select value={code} onChange={e=>setCode(e.target.value)}>
            {services.map(s=><option key={s.code} value={s.code}>{s.name}{s.phase>1?" (قريبًا)":""}</option>)}
          </select>
          <label>{service?.identifierLabel}</label>
          <input value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder={service?.identifierHint} inputMode="numeric"/>
          <label>المبلغ (جنيه)</label>
          <input type="number" min="1" value={amount} onChange={e=>setAmount(Number(e.target.value))}/>
          <div style={{marginTop:16}}>
            <div className="row"><span>قيمة الخدمة</span><b>{egp(amount||0)}</b></div>
            <div className="row"><span>رسوم الخدمة</span><b>{egp(fee)}</b></div>
            <div className="row total"><span>الإجمالي</span><span>{egp((amount||0)+fee)}</span></div>
          </div>
          <button className="btn" style={{width:"100%",marginTop:18,padding:16,fontSize:17}} disabled={loading} onClick={pay}>
            {loading?"جاري التنفيذ…":"ادفع الآن"}</button>
          {msg&&<div className="ok">✅ {msg}</div>}
          {err&&<div className="err">⚠️ {err}</div>}
          <p className="muted" style={{lineHeight:1.8}}>نسخة MVP تجريبية: التنفيذ الفعلي للخدمات يتم بعد التعاقد مع مجمّع دفع مرخص وربط واجهاته.</p>
        </section>

        <aside>
          <section className="card">
            <div className="muted">رصيد المحفظة التجريبي</div>
            <div className="balance">{egp(2500)}</div>
            <p className="muted">إيداع وسحب وتحويل وشراء — تُفعّل بترخيص/شراكة بنكية.</p>
            <span className="badge">كارت دفع: مرحلة لاحقة مرخصة</span>
          </section>
          <section className="card" style={{marginTop:18}}>
            <h3 style={{marginTop:0}}>آخر العمليات</h3>
            {txs.length===0?<p className="muted">لا توجد عمليات بعد. جرّب عملية دفع من النموذج.</p>:
              txs.map(t=><div className="tx" key={t.id}><div><b>{t.serviceName}</b><div className="muted">{t.identifier} • {t.providerRef}</div></div><b>{egp(t.total)}</b></div>)}
          </section>
        </aside>
      </div>

      <section id="services">
        <h2>خدماتنا</h2>
        <div className="cats">
          {CATEGORIES.map(c=><button key={c.id} className={"cat"+(cat===c.id?" active":"")} onClick={()=>{pickCat(c.id);document.getElementById("pay")?.scrollIntoView({behavior:"smooth"});}}>
            <div className="icon">{c.icon}</div><h3>{c.name}</h3><p>{c.desc}</p></button>)}
        </div>
      </section>

      <section className="card" id="merchants" style={{marginBottom:50}}>
        <h2 style={{marginTop:0}}>حلول الشركات والتجار</h2>
        <p style={{lineHeight:1.9}}>قبول المدفوعات عبر بوابة رقمية ونقاط بيع، روابط دفع، إدارة التحصيل والفواتير للمشروعات الصغيرة والمتوسطة والشركات الكبرى، وتقارير تسوية يومية.</p>
        <span className="badge">API للتجار + Webhooks + لوحة تحكم — في خطة المرحلة الثانية</span>
      </section>
    </main>
    <footer>إيجي باي • المدفوعات الرقمية والحلول المالية في مصر</footer>
  </>;
}
