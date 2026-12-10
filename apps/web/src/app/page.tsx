"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [activeOrg, setActiveOrg] = useState<any>(null);
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. Load session and active organization on mount
  useEffect(() => {
    const loadData = async () => {
      const sessionRes = await authClient.getSession();
      setSession(sessionRes.data);

      if (sessionRes.data?.session?.activeOrganizationId) {
        // Fetch the full organization details
        const orgRes = await authClient.organization.getFullOrganization({
          query: { organizationId: sessionRes.data.session.activeOrganizationId },
        });
        setActiveOrg(orgRes.data);
      }

      setLoading(false);
    };

    loadData();
  }, []);

  // 2. Handle creating a new organization
  const createOrg = async () => {
    if (!orgName || !orgSlug) return setMessage("Please fill in all fields");

    const res = await authClient.organization.create({
      name: orgName,
      slug: orgSlug,
    });

    if (res.error) {
      setMessage("❌ Error: " + res.error.message);
    } else {
      setMessage("✅ Organization created! Refreshing...");
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  // 3. Handle signing out
  const signOut = async () => {
    await authClient.signOut();
    window.location.reload();
  };

  if (loading) return <div style={{ padding: "2rem" }}>Loading...</div>;

  // 4. Not logged in? Show Sign In
  if (!session?.user) {
    return (
      <div style={{ padding: "2rem", maxWidth: 400, margin: "0 auto" }}>
        <h1>Please Sign In</h1>
        <p>Go back and sign in to continue.</p>
      </div>
    );
  }

  // 5. Logged in, but NO active organization? Show Onboarding
  if (!session.session?.activeOrganizationId) {
    return (
      <main style={{ padding: "2rem", maxWidth: 500, margin: "0 auto", fontFamily: "sans-serif" }}>
        <h1>Welcome, {session.user.name}! 👋</h1>
        <p>You are signed in as <strong>{session.user.email}</strong>.</p>
        <hr style={{ margin: "2rem 0" }} />
        <h2>Create your Organization</h2>
        <p>To get started, you need to create a workspace.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            style={{ padding: "0.8rem", fontSize: "1rem" }}
            placeholder="Organization Name (e.g. Acme Corp)"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
          <input
            style={{ padding: "0.8rem", fontSize: "1rem" }}
            placeholder="URL Slug (e.g. acme-corp)"
            value={orgSlug}
            onChange={(e) => setOrgSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
          />
          <button
            onClick={createOrg}
            style={{ padding: "1rem", fontSize: "1rem", background: "black", color: "white", cursor: "pointer" }}
          >
            Create Organization
          </button>
        </div>
        {message && <p style={{ marginTop: "1rem", color: message.includes("❌") ? "red" : "green" }}>{message}</p>}
      </main>
    );
  }

  // 6. Logged in AND has an active organization? Show Dashboard
  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1>🚀 KoaChat Dashboard</h1>
        <button onClick={signOut} style={{ padding: "0.5rem 1rem" }}>
          Sign Out
        </button>
      </div>

      <div style={{ background: "#f4f4f5", padding: "2rem", borderRadius: "8px" }}>
        <h2>Active Workspace</h2>
        {activeOrg ? (
          <>
            <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
              {activeOrg.name}
              <span style={{ fontSize: "1rem", color: "#666", marginLeft: "1rem" }}>({activeOrg.slug})</span>
            </p>
            <p style={{ color: "green", marginTop: "1rem" }}>✅ You are inside your organization.</p>
          </>
        ) : (
          <p>Loading organization details...</p>
        )}
      </div>

      <div style={{ marginTop: "2rem", display: "flex", gap: "1rem" }}>
        <Link href="/inbox" style={{ padding: "0.75rem 1.5rem", background: "#0070f3", color: "white", textDecoration: "none", borderRadius: "8px" }}>
          Go to Agent Inbox &rarr;
        </Link>
        <Link href="/chat" style={{ padding: "0.75rem 1.5rem", background: "#333", color: "white", textDecoration: "none", borderRadius: "8px" }}>
          Open Chat Widget &rarr;
        </Link>
      </div>
    </main>
  );
}