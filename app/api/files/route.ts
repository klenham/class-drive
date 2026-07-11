import { NextRequest, NextResponse } from "next/server";
import { list, del } from "@vercel/blob";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { slugifyName } from "@/lib/slug";

export async function GET() {
  const { blobs } = await list();

  const files = blobs
    .map((blob) => {
      // pathname looks like "ama-owusu/1721000000000-notes.pdf"
      const [uploaderSlug, ...rest] = blob.pathname.split("/");
      const rawName = rest.join("/") || blob.pathname;
      const displayName = rawName.replace(/^\d+-/, "");
      return {
        url: blob.url,
        pathname: blob.pathname,
        uploaderSlug,
        displayName,
        size: blob.size,
        uploadedAt: blob.uploadedAt,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

  return NextResponse.json({ files });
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

  const { blobs } = await list({ prefix: pathname });
  const match = blobs.find((b) => b.pathname === pathname);
  if (!match) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  await del(match.url);
  return NextResponse.json({ ok: true });
}
