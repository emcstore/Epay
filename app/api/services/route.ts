import { NextResponse } from "next/server";
import { SERVICES, CATEGORIES } from "@/lib/services-data";
export async function GET(){ return NextResponse.json({categories:CATEGORIES,services:SERVICES}); }
