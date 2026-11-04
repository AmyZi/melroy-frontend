"use client";
import { useState } from "react";

export default function ForgotPassword() {
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!username.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });
      const data = await res.json();
      setMessage(data.message ?? "Request sent.");
    } catch {
      setMessage("Network error. Try again.");
    }
    setLoading(false);
  };

  return (
    <div className="page-shell centered">
      <div className="card card--narrow">
        <h1 className="step-title">Forgot password</h1>
        <p className="step-subtitle">Enter your admin username and we will email you a reset link.</p>
        <div className="form-fields">
          <div className="field">
            <label htmlFor="fp-user">Username</label>
            <input id="fp-user" type="text" autoComplete="username" value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()} />
          </div>
          {message && <div className="alert alert-success">{message}</div>}
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
          <a href="/admin" className="btn btn-ghost">Back to sign in</a>
        </div>
      </div>
    </div>
  );
}