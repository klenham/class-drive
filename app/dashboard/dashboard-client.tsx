"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { slugifyName } from "@/lib/slug";

type FileEntry = {
  url: string;
  pathname: string;
  uploaderSlug: string;
  displayName: string;
  size: number;
  uploadedAt: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  }) + " · " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function extension(name: string) {
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1].slice(0, 4) : "file";
}

export default function DashboardClient({ name }: { name: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mySlug = slugifyName(name);

  const loadFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      if (res.ok) setFiles(data.files);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();

    const intervalId = window.setInterval(() => {
      loadFiles();
    }, 10000);

    const handleFocus = () => {
      loadFiles();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadFiles]);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    for (const file of Array.from(fileList)) {
      setUploading(file.name);
      try {
        const formData = new FormData();
        formData.append("file", file, file.name);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Upload failed.");
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? `Couldn't upload ${file.name}: ${err.message}`
            : `Couldn't upload ${file.name}.`
        );
      }
    }
    setUploading(null);
    loadFiles();
  }

  async function handleDelete(pathname: string) {
    const confirmed = window.confirm("Remove this file for everyone?");
    if (!confirmed) return;
    setFiles((prev) => prev.filter((f) => f.pathname !== pathname));
    const res = await fetch("/api/files", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pathname }),
    });
    if (!res.ok) {
      setError("Couldn't delete that file.");
      loadFiles();
    }
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="page">
      <div className="topbar">
        <div className="brand">
          <span className="mark">The Shelf</span>
          <span className="who">signed in as {name}</span>
        </div>
        <button className="logout-link" onClick={handleLogout}>
          Sign out
        </button>
      </div>

      <div className="binder">
        <div className="holes">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <p className="section-label">Add a file</p>
        <div
          className={`dropzone${dragActive ? " active" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
        >
          <div>
            Drag a file here, or{" "}
            <strong>click below to browse</strong>
          </div>
          <label className="file-input-label" htmlFor="file-input">
            Choose file
          </label>
          <input
            id="file-input"
            ref={inputRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              handleFiles(e.target.files);
              if (inputRef.current) inputRef.current.value = "";
            }}
          />
          {uploading && (
            <div className="upload-progress">Uploading {uploading}…</div>
          )}
        </div>

        {error && <div className="toast error">{error}</div>}

        <p className="section-label">Shared with the class</p>
        {loadingFiles ? (
          <div className="empty-state">Loading files…</div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            Nothing here yet. Be the first to add a file.
          </div>
        ) : (
          <div>
            {files.map((file) => (
              <div className="file-row" key={file.pathname}>
                <div className="file-icon">{extension(file.displayName)}</div>
                <div className="file-meta">
                  <div className="file-name">{file.displayName}</div>
                  <div className="file-sub">
                    <span className="tab">
                      {file.uploaderSlug === mySlug ? "you" : file.uploaderSlug.replace(/-/g, " ")}
                    </span>
                    <span>{formatSize(file.size)}</span>
                    <span>{formatDate(file.uploadedAt)}</span>
                  </div>
                </div>
                <div className="file-actions">
                  <a
                    className="icon-btn"
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={file.displayName}
                  >
                    Download
                  </a>
                  {file.uploaderSlug === mySlug && (
                    <button
                      className="icon-btn danger"
                      onClick={() => handleDelete(file.pathname)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
