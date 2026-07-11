import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { slugifyName } from "@/lib/slug";

// This route authorizes direct-from-browser uploads to Vercel Blob.
// The file bytes never pass through our server, only this small
// handshake does — good for large files and slow connections.
export async function POST(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Force every upload into the signed-in user's own folder,
        // no matter what pathname the client asked for, and keep
        // the original filename after a timestamp for uniqueness.
        const safeName = pathname.split("/").pop() || "file";
        const prefixedPathname = `${slugifyName(session.name)}/${Date.now()}-${safeName}`;
        return {
          allowedContentTypes: undefined,
          addRandomSuffix: false,
          tokenPayload: JSON.stringify({ uploader: session.name }),
          pathname: prefixedPathname,
        };
      },
      onUploadCompleted: async () => {
        // No database to update — Vercel Blob's own listing is our
        // source of truth, so there's nothing to do here.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 400 }
    );
  }
}
