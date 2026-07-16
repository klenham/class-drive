import { promises as fs } from "fs";
import path from "path";

export const UPLOADS_DIR = path.join(process.cwd(), "uploads");

function normalizePathname(pathname: string) {
  const cleaned = pathname.replace(/\\/g, "/").replace(/^\/+/g, "").replace(/\/+$|\s+$/g, "");
  if (cleaned.includes("..")) {
    throw new Error("Invalid pathname.");
  }
  return cleaned;
}

export function getUploadFilePath(pathname: string) {
  return path.join(UPLOADS_DIR, normalizePathname(pathname));
}

export function displayNameFromPathname(pathname: string) {
  const rawName = pathname.split("/").pop() || pathname;
  return rawName.replace(/^[0-9]+-/, "");
}

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function saveFile(
  uploaderSlug: string,
  fileName: string,
  buffer: Buffer
) {
  await ensureUploadsDir();
  const pathname = `${uploaderSlug}/${Date.now()}-${fileName}`;
  const filePath = getUploadFilePath(pathname);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
  const stats = await fs.stat(filePath);

  return {
    pathname,
    url: `/api/files/download?pathname=${encodeURIComponent(pathname)}`,
    uploaderSlug,
    displayName: displayNameFromPathname(pathname),
    size: stats.size,
    uploadedAt: stats.mtime.toISOString(),
  };
}

export async function listFiles() {
  try {
    await ensureUploadsDir();
  } catch {
    return [];
  }

  const files: Array<{
    pathname: string;
    uploaderSlug: string;
    displayName: string;
    size: number;
    uploadedAt: string;
    url: string;
  }> = [];

  async function walk(directory: string) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        const relPath = path.relative(UPLOADS_DIR, fullPath).replace(/\\/g, "/");
        const stats = await fs.stat(fullPath);
        const uploaderSlug = relPath.split("/")[0];
        files.push({
          pathname: relPath,
          uploaderSlug,
          displayName: displayNameFromPathname(relPath),
          size: stats.size,
          uploadedAt: stats.mtime.toISOString(),
          url: `/api/files/download?pathname=${encodeURIComponent(relPath)}`,
        });
      }
    }
  }

  await walk(UPLOADS_DIR);
  return files;
}

export async function removeFile(pathname: string) {
  const filePath = getUploadFilePath(pathname);
  await fs.unlink(filePath);
}
