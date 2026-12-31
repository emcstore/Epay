export type ServiceItem = {
  code: string; name: string; category: string; provider: string;
  identifierLabel: string; identifierHint: string; feePercent: number; minFee: number; phase: 1|2|3;
};
export const CATEGORIES = [
  { id:"telecom", name:"الاتصالات والإنترنت", icon:"📱", desc:"شحن رصيد وفواتير موبايل وخط أرضي وإنترنت" },
  { id:"utilities", name:"المرافق والحكومة", icon:"💡", desc:"كهرباء ومياه وغاز وخدمات حكومية" },
  { id:"education", name:"التعليم والتأمينات", icon:"🎓", desc:"مدارس وجامعات وتأمينات ونقابات وتأمين صحي" },
  { id:"reference", name:"الدفع بالرقم المرجعي", icon:"🧾", desc:"مدفوعات المتاجر والمنصات برقم مرجعي" },
  { id:"wallet", name:"المحفظة والكروت", icon:"💳", desc:"إيداع وسحب وتحويل وكارت دفع" },
  { id:"merchants", name:"حلول الشركات والتجار", icon:"🏪", desc:"قبول مدفوعات وتحصيل وفواتير للشركات" },
] as const;

export const SERVICES: ServiceItem[] = [
  // الاتصالات - الشركات الأربع
  ...["WE","Vodafone","Orange","Etisalat"].flatMap(p=>[
    {code:`${p.toLowerCase()}-topup`,name:`شحن رصيد ${p}`,category:"telecom",provider:p,identifierLabel:"رقم الموبايل",identifierHint:"01xxxxxxxxx",feePercent:0,minFee:0,phase:1 as const},
    {code:`${p.toLowerCase()}-bill`,name:`فاتورة موبايل ${p}`,category:"telecom",provider:p,identifierLabel:"رقم الموبايل",identifierHint:"01xxxxxxxxx",feePercent:1,minFee:3,phase:1 as const},
    {code:`${p.toLowerCase()}-internet`,name:`إنترنت ${p}`,category:"telecom",provider:p,identifierLabel:"رقم الخط / الحساب",identifierHint:"رقم الخط الأرضي أو الحساب",feePercent:1,minFee:3,phase:1 as const},
  ]),
  {code:"we-landline",name:"الخط الأرضي WE",category:"telecom",provider:"WE",identifierLabel:"رقم الخط الأرضي",identifierHint:"02xxxxxxxx",feePercent:1,minFee:3,phase:1},
  // المرافق
  {code:"electricity",name:"فاتورة الكهرباء",category:"utilities",provider:"شركات الكهرباء",identifierLabel:"رقم العداد / المشترك",identifierHint:"رقم المشترك في الفاتورة",feePercent:1,minFee:3,phase:1},
  {code:"water",name:"فاتورة المياه",category:"utilities",provider:"شركات المياه",identifierLabel:"رقم العداد / المشترك",identifierHint:"رقم المشترك",feePercent:1,minFee:3,phase:1},
  {code:"gas",name:"فاتورة الغاز",category:"utilities",provider:"شركات الغاز",identifierLabel:"رقم المشترك",identifierHint:"رقم المشترك",feePercent:1,minFee:3,phase:1},
  {code:"gov",name:"خدمات حكومية",category:"utilities",provider:"جهات حكومية",identifierLabel:"الرقم القومي / رقم الطلب",identifierHint:"14 رقمًا",feePercent:1,minFee:5,phase:2},
  // التعليم والتأمينات
  {code:"school",name:"مصروفات مدارس",category:"education",provider:"مدارس",identifierLabel:"الرقم القومي للطالب",identifierHint:"14 رقمًا",feePercent:1,minFee:5,phase:1},
  {code:"university",name:"مصروفات جامعات",category:"education",provider:"جامعات",identifierLabel:"رقم الطالب / الرقم القومي",identifierHint:"رقم الطالب",feePercent:1,minFee:5,phase:1},
  {code:"insurance",name:"التأمينات الاجتماعية",category:"education",provider:"التأمينات",identifierLabel:"الرقم التأميني / القومي",identifierHint:"الرقم التأميني",feePercent:1,minFee:5,phase:2},
  {code:"syndicate",name:"اشتراكات النقابات",category:"education",provider:"نقابات",identifierLabel:"رقم العضوية",identifierHint:"رقم العضوية",feePercent:1,minFee:5,phase:2},
  {code:"health-insurance",name:"التأمين الصحي",category:"education",provider:"التأمين الصحي",identifierLabel:"الرقم القومي",identifierHint:"14 رقمًا",feePercent:1,minFee:5,phase:2},
  // مرجعي وتجار
  {code:"reference-pay",name:"دفع برقم مرجعي",category:"reference",provider:"متاجر ومنصات",identifierLabel:"الرقم المرجعي",identifierHint:"الرقم المرجعي من المتجر",feePercent:1,minFee:3,phase:1},
  {code:"merchant-collect",name:"تحصيل فواتير التجار",category:"merchants",provider:"حلول التجار",identifierLabel:"رقم الفاتورة",identifierHint:"رقم الفاتورة",feePercent:1.5,minFee:5,phase:2},
  {code:"payment-link",name:"رابط دفع للشركات",category:"merchants",provider:"حلول التجار",identifierLabel:"رقم الطلب",identifierHint:"رقم الطلب",feePercent:1.5,minFee:5,phase:2},
  // محفظة - مرحلة مرخصة
  {code:"wallet-topup",name:"شحن المحفظة",category:"wallet",provider:"محفظة إيجي باي",identifierLabel:"رقم الموبايل",identifierHint:"01xxxxxxxxx",feePercent:0,minFee:0,phase:1},
  {code:"wallet-transfer",name:"تحويل بين المحافظ",category:"wallet",provider:"محفظة إيجي باي",identifierLabel:"رقم موبايل المستلم",identifierHint:"01xxxxxxxxx",feePercent:0.5,minFee:2,phase:2},
];
export const calcFee=(s:ServiceItem,amount:number)=>Math.max(s.minFee, Math.round(amount*s.feePercent)/100);
