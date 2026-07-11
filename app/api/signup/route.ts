import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, createSessionToken } from "@/lib/auth";
import { createUser } from "@/lib/users";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const inviteCode =
    typeof body?.inviteCode === "string" ? body.inviteCode : "";

  if (!name) {
    return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  }
  if (name.length > 60) {
    return NextResponse.json({ error: "That name is too long." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const classPassword = process.env.CLASS_PASSWORD;
  if (!classPassword) {
    return NextResponse.json(
      { error: "Server isn't configured yet. Set CLASS_PASSWORD." },
      { status: 500 }
    );
  }
  if (inviteCode !== classPassword) {
    return NextResponse.json(
      { error: "Wrong class invite code." },
      { status: 401 }
    );
  }

  const user = await createUser(name, password);
  if (!user) {
    return NextResponse.json(
      { error: "That name is already taken. Try another, or sign in instead." },
      { status: 409 }
    );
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
