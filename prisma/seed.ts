import { PrismaClient } from "@prisma/client";
import { SERVICES } from "../lib/services-data";
const prisma=new PrismaClient();
async function main(){
  for(const s of SERVICES){
    const provider=await prisma.provider.upsert({where:{name:s.provider},update:{},create:{name:s.provider}});
    await prisma.service.upsert({where:{code:s.code},
      update:{name:s.name,category:s.category,feePercent:s.feePercent,minFee:s.minFee,phase:s.phase,providerId:provider.id},
      create:{code:s.code,name:s.name,category:s.category,feePercent:s.feePercent,minFee:s.minFee,phase:s.phase,providerId:provider.id}});
  }
  const user=await prisma.user.upsert({where:{email:"demo@egypay.local"},update:{},
    create:{name:"مستخدم تجريبي",email:"demo@egypay.local",phone:"01000000000"}});
  await prisma.wallet.upsert({where:{userId:user.id},update:{},create:{userId:user.id,balance:2500}});
  console.log("Seed done:",SERVICES.length,"services");
}
main().finally(()=>prisma.$disconnect());
