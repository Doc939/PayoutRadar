"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) { setError(error.message || 'Unable to sign in.'); return; }
      router.refresh();
    } catch { setError('Unable to connect. Please try again.'); }
    finally { setLoading(false); }
  }

  return (
    <main className="wrap section" style={{ maxWidth: 420 }}>
      <div className="eyebrow">Admin</div>
      <h1>Sign in</h1>
      <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 12, padding: 24 }}>
        <label style={{ display: "grid", gap: 4 }}>
          <span className="firm-sub">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          <span className="firm-sub">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        {error && <p style={{ color: "var(--red)", fontSize: "0.85rem" }}>{error}</p>}
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p style={{ marginTop: 12 }}>
        <a href="/admin/forgot-password" className="muted">Forgot password?</a>
      </p>
    </main>
  );
}
