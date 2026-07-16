import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { slugifyName } from "@/lib/slug";
import { listFiles, removeFile } from "@/lib/file-store";

export async function GET() {
  const files = await listFiles();
  const ordered = files.sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );
  return NextResponse.json({ files: ordered });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { pathname } = (await request.json().catch(() => ({}))) as {
    pathname?: string;
  };
  if (!pathname) {
    return NextResponse.json({ error: "Missing file." }, { status: 400 });
  }

  const ownerSlug = pathname.split("/")[0];
  if (ownerSlug !== slugifyName(session.name)) {
    return NextResponse.json(
      { error: "You can only delete files you uploaded." },
      { status: 403 }
    );
  }

  try {
    await removeFile(pathname);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}
