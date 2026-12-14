"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../lib/auth-client";

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // If already signed in, go straight to the inbox
  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (data?.session) router.push("/inbox");
      setChecking(false);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
        });
        if (error) throw new Error(error.message || "Sign up failed");
      } else {
        const { error } = await authClient.signIn.email({
          email,
          password,
        });
        if (error) throw new Error(error.message || "Sign in failed");
      }
      router.push("/inbox");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div style={wrap}>
        <p style={{ color: "#666" }}>Loading…</p>
      </div>
    );
  }

  return (
    <div style={wrap}>
      <div style={card}>
        <h1 style={{ margin: "0 0 4px", fontSize: 24 }}>KoaChat</h1>
        <p style={{ margin: "0 0 20px", color: "#666", fontSize: 14 }}>
          {mode === "signin"
            ? "Sign in to your agent dashboard"
            : "Create an account & organization"}
        </p>

        <div style={tabs}>
          <button
            style={tab(mode === "signin")}
            onClick={() => setMode("signin")}
          >
            Sign In
          </button>
          <button
            style={tab(mode === "signup")}
            onClick={() => setMode("signup")}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          {mode === "signup" && (
            <input
              style={input}
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            style={input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            style={input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p style={{ color: "#d00", fontSize: 13, margin: 0 }}>{error}</p>
          )}

          <button type="submit" style={btn} disabled={loading}>
            {loading
              ? "Please wait…"
              : mode === "signin"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

const wrap: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#f6f7f9",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};
const card: React.CSSProperties = {
  width: 360,
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 28,
  boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
};
const tabs: React.CSSProperties = {
  display: "flex",
  gap: 8,
  marginBottom: 18,
};
const tab = (active: boolean): React.CSSProperties => ({
  flex: 1,
  padding: "8px 0",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  background: active ? "#0070f3" : "#fff",
  color: active ? "#fff" : "#333",
  cursor: "pointer",
  fontSize: 14,
});
const input: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  fontSize: 14,
  outline: "none",
};
const btn: React.CSSProperties = {
  padding: "11px 0",
  background: "#0070f3",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontSize: 15,
  cursor: "pointer",
};