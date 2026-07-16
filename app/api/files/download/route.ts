import { NextRequest, NextResponse } from "next/server";
import { getUploadFilePath } from "@/lib/file-store";
import { promises as fs } from "fs";

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("pathname");
  if (!pathname) {
    return NextResponse.json({ error: "Missing pathname." }, { status: 400 });
  }

  try {
    const filePath = getUploadFilePath(pathname);
    const file = await fs.readFile(filePath);
    return new NextResponse(file, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${pathname.split("/").pop() || "file"}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}
