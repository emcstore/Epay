import { NextResponse } from "next/server";
import { z } from "zod";
import { SERVICES, calcFee } from "@/lib/services-data";
import { mockProvider } from "@/lib/providers/mock";
import { prisma, hasDb } from "@/lib/prisma";

const Body=z.object({
  serviceCode:z.string().min(2),
  identifier:z.string().min(5).max(30),
  amount:z.number().positive().max(100000),
  idempotencyKey:z.string().min(8),
});

export async function POST(req:Request){
  const parsed=Body.safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return NextResponse.json({error:"بيانات غير صحيحة",details:parsed.error.flatten()},{status:400});
  const {serviceCode,identifier,amount,idempotencyKey}=parsed.data;
  const service=SERVICES.find(s=>s.code===serviceCode);
  if(!service) return NextResponse.json({error:"خدمة غير موجودة"},{status:404});
  const fee=calcFee(service,amount); const total=amount+fee;

  // منع تكرار نفس العملية عند إعادة الإرسال
  if(hasDb()){
    const existing=await prisma.transaction.findUnique({where:{idempotencyKey}}).catch(()=>null);
    if(existing) return NextResponse.json({transaction:existing,duplicate:true});
  }
  const result=await mockProvider.pay({serviceCode,identifier,amount,idempotencyKey});
  const tx={id:result.providerRef,serviceCode,serviceName:service.name,provider:service.provider,identifier,amount,fee,total,status:result.status,providerRef:result.providerRef,createdAt:new Date().toISOString(),demo:!hasDb()};

  if(hasDb()){
    try{
      const svc=await prisma.service.findUnique({where:{code:serviceCode}});
      const user=await prisma.user.findFirst({where:{email:"demo@egypay.local"}});
      if(svc&&user){
        const saved=await prisma.transaction.create({data:{userId:user.id,serviceId:svc.id,identifier,amount,fee,total,status:result.status,providerRef:result.providerRef,idempotencyKey}});
        return NextResponse.json({transaction:{...tx,id:saved.id,demo:false},message:result.message},{status:201});
      }
    }catch(e){ console.error("DB save failed",e); }
  }
  return NextResponse.json({transaction:tx,message:result.message+" (وضع تجريبي: اربط Neon لحفظ العمليات)"},{status:201});
}

export async function GET(){
  if(hasDb()){
    const rows=await prisma.transaction.findMany({orderBy:{createdAt:"desc"},take:20,include:{service:true}}).catch(()=>[]);
    return NextResponse.json({transactions:rows});
  }
  return NextResponse.json({transactions:[],demo:true});
}
