import type { PaymentProvider } from "./types";
// مزود تجريبي للـ MVP فقط. عند التعاقد مع مجمّع دفع مرخص في مصر
// (مثل Paymob / Fawry / Kashier) يُستبدل هذا الملف بمحول حقيقي بنفس الواجهة،
// دون تغيير الفرونت أو الـ API.
export const mockProvider: PaymentProvider = {
  name:"mock",
  async pay(req){
    await new Promise(r=>setTimeout(r,600));
    return { ok:true, status:"SUCCESS",
      providerRef:"MP-"+Date.now().toString(36).toUpperCase(),
      message:`تم تنفيذ عملية ${req.serviceCode} تجريبيًا بنجاح` };
  }
};
