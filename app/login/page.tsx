"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't sign in.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <span className="eyebrow">Class Drive</span>
        <h1>The Shelf</h1>
        <p className="sub">
          Sign in with your name and the class password to upload and grab
          files with everyone.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ama Owusu"
            autoComplete="name"
            required
          />
          <label htmlFor="password">Class password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ask your instructor or class rep"
            autoComplete="current-password"
            required
          />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Enter The Shelf"}
          </button>
        </form>
        {error && <div className="form-error">{error}</div>}
        <p className="auth-switch">
          New here? <Link href="/signup">Create your spot</Link>
        </p>
      </div>
    </div>
  );
}
