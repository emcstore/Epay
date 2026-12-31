import { NextResponse } from "next/server";
import { hasDb } from "@/lib/prisma";
export const dynamic="force-dynamic";
export async function GET(){ return NextResponse.json({ok:true,app:"egypay",database:hasDb()?"configured":"demo-mode (DATABASE_URL غير مضبوط)",provider:process.env.PAYMENT_PROVIDER||"mock",time:new Date().toISOString()}); }
