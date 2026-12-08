"use client";

import { useState } from "react";
import { authClient } from "../../../lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (result.error) {
        setError(result.error.message || "Unable to request a reset link.");
        return;
      }
      setSent(true);
    } catch {
      setError("Unable to request a reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="wrap section" style={{ maxWidth: 420 }}>
      <div className="eyebrow">Admin</div>
      <h1>Reset password</h1>
      {sent ? (
        <div className="card" style={{ padding: 24 }}>
          <p>If an account exists for that address, a reset link has been sent. Check your inbox and spam folder.</p>
          <a href="/admin" className="btn">Back to sign in</a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 12, padding: 24 }}>
          <label style={{ display: "grid", gap: 4 }}>
            <span className="firm-sub">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
            />
          </label>
          {error && <p style={{ color: "var(--red)", fontSize: "0.85rem" }}>{error}</p>}
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
          <a href="/admin" className="muted">Back to sign in</a>
        </form>
      )}
    </main>
  );
}
