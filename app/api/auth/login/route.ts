import { NextRequest, NextResponse } from "next/server";
import { adminCredentials, sessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json().catch(() => ({}));
  const creds = adminCredentials();
  if (username !== creds.username || password !== creds.password) {
    return NextResponse.json({ ok: false, error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, name: creds.displayName, username: creds.username });
  res.cookies.set(SESSION_COOKIE, sessionToken(), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8,
    secure: process.env.NODE_ENV === "production",
  });
  res.cookies.set("egypay_user", encodeURIComponent(creds.displayName), { path: "/", maxAge: 60 * 60 * 8 });
  return res;
}
