import React, { useState } from "react";
import api, { errorText } from "../api";

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = username.trim();
    if (!name) return;
    setBusy(true);
    setError("");
    api
      .post("/user", { username: name })
      .then(() => onLogin(name))
      .catch((err) => {
        setError(errorText(err, "Couldn't reach the server. Try again in a minute."));
        setBusy(false);
      });
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-xs">
        <h1 className="mb-6 text-center text-2xl font-semibold">Habits</h1>
        <input
          autoFocus
          aria-label="Username"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="field mb-3"
        />
        <button disabled={busy} className="primary w-full">
          {busy ? "Connecting…" : "Continue"}
        </button>
        {busy && <p className="muted mt-3 text-center">The server can take a minute to wake up.</p>}
        {error && <p className="mt-3 text-center text-sm text-red-400">{error}</p>}
      </form>
    </div>
  );
}

export default LoginPage;
