"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (password.length < 12) { setError("Use at least 12 characters."); return; }
    if (password !== confirm) { setError("The passwords don't match."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (res.ok) setDone(true);
      else setError(data.error || "Could not change the password.");
    } catch {
      setError("Network error. Try again.");
    }
    setLoading(false);
  };

  if (!token) {
    return <div className="alert alert-error">This link is incomplete. Request a new one.</div>;
  }

  if (done) {
    return (
      <>
        <div className="alert alert-success">Password changed.</div>
        <a href="/admin" className="btn btn-primary">Sign in</a>
      </>
    );
  }

  return (
    <div className="form-fields">
      <div className="field">
        <label htmlFor="rp-new">New password</label>
        <input id="rp-new" type="password" autoComplete="new-password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="rp-confirm">Confirm new password</label>
        <input id="rp-confirm" type="password" autoComplete="new-password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <button className="btn btn-primary" onClick={submit} disabled={loading}>
        {loading ? "Saving..." : "Set new password"}
      </button>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <div className="page-shell centered">
      {/* keep the token out of the Referer header */}
      <meta name="referrer" content="no-referrer" />
      <div className="card card--narrow">
        <h1 className="step-title">Choose a new password</h1>
        <Suspense><ResetForm /></Suspense>
      </div>
    </div>
  );
}