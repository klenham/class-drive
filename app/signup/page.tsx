"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password, inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't create your spot.");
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
        <h1>Create your spot</h1>
        <p className="sub">
          Pick the name you want classmates to see and a password of your
          own, plus the class invite code to prove you belong here.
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
          <label htmlFor="password">Choose a password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete="new-password"
            minLength={6}
            required
          />
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Type it again"
            autoComplete="new-password"
            minLength={6}
            required
          />
          <label htmlFor="inviteCode">Class invite code</label>
          <input
            id="inviteCode"
            type="password"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Ask your instructor or class rep"
            autoComplete="off"
            required
          />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating your spot…" : "Create your spot"}
          </button>
        </form>
        {error && <div className="form-error">{error}</div>}
        <p className="auth-switch">
          Already have a spot? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
