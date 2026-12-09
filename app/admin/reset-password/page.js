"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "../../../lib/auth/client";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const [loading, setLoading] = useState(false);

  // Read the token exactly once. The effect runs twice in development (React
  // Strict Mode); without this guard the second run finds the already-cleaned
  // URL, wipes the token and shows "invalid or expired" for a valid link.
  const linkRead = useRef(false);

  useEffect(() => {
    if (linkRead.current) return;
    linkRead.current = true;
    const query = new URLSearchParams(window.location.search);
    const resetToken = query.get("token") || "";
    setToken(resetToken);
    if (query.has("error") || !resetToken) {
      setError("This reset link is invalid or expired. Request a new one.");
    }
    if (window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This reset link is invalid or expired. Request a new one.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) {
        setError(result.error.message || "Unable to reset the password.");
        return;
      }
      setComplete(true);
    } catch {
      setError("Unable to reset the password. Request a new link and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="wrap section" style={{ maxWidth: 420 }}>
      <div className="eyebrow">Admin</div>
      <h1>Choose a new password</h1>
      {complete ? (
        <div className="card" style={{ padding: 24 }}>
          <p>Your password has been updated.</p>
          <a href="/admin" className="btn primary">Continue to sign in</a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 12, padding: 24 }}>
          <label style={{ display: "grid", gap: 4 }}>
            <span className="firm-sub">New password</span>
            <input
              type="password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
            />
          </label>
          <label style={{ display: "grid", gap: 4 }}>
            <span className="firm-sub">Confirm new password</span>
            <input
              type="password"
              required
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
            />
          </label>
          {error && <p style={{ color: "var(--red)", fontSize: "0.85rem" }}>{error}</p>}
          <button type="submit" className="btn primary" disabled={loading || !token}>
            {loading ? "Updating…" : "Set new password"}
          </button>
          <a href="/admin/forgot-password" className="muted">Request another reset link</a>
        </form>
      )}
    </main>
  );
}
