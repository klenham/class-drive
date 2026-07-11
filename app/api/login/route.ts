import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, createSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!name) {
    return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  }
  if (name.length > 60) {
    return NextResponse.json({ error: "That name is too long." }, { status: 400 });
  }

  const classPassword = process.env.CLASS_PASSWORD;
  if (!classPassword) {
    return NextResponse.json(
      { error: "Server isn't configured yet. Set CLASS_PASSWORD." },
      { status: 500 }
    );
  }

  if (password !== classPassword) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  const token = await createSessionToken({ name });
  const response = NextResponse.json({ ok: true, name });
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
