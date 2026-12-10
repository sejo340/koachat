"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function ChatWidget() {
  const [orgId, setOrgId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Fetch messages
  const { data: messages, refetch: refetchMessages } = trpc.widget.getMessages.useQuery(
    { organizationId: orgId, contactEmail: email },
    { enabled: !!orgId && !!email }
  );

  // Send message
  const sendMessage = trpc.widget.sendMessage.useMutation({
    onSuccess: () => {
      setMessage("");
      refetchMessages();
    },
    onError: (err) => {
      alert("Error sending message: " + err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !name || !email || !message) return;
    sendMessage.mutate({
      organizationId: orgId,
      contactName: name,
      contactEmail: email,
      message,
    });
  };

  return (
    <div style={{ maxWidth: 400, margin: "2rem auto", fontFamily: "sans-serif", border: "1px solid #ddd", borderRadius: 8, padding: "1rem", background: "#fff" }}>
      <h2 style={{ marginTop: 0 }}>💬 KoaChat Widget</h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem", borderBottom: "1px solid #eee", paddingBottom: "1rem" }}>
        <input placeholder="Organization ID (from Neon)" value={orgId} onChange={(e) => setOrgId(e.target.value)} style={{ padding: "0.5rem" }} />
        <input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: "0.5rem" }} />
        <input placeholder="Your Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: "0.5rem" }} />
      </div>

      <div style={{ height: 200, overflowY: "auto", border: "1px solid #eee", padding: "0.5rem", marginBottom: "0.5rem", background: "#f9f9f9" }}>
        {messages && messages.length > 0 ? (
          messages.map((msg: any) => (
            <div key={msg.id} style={{ marginBottom: "0.5rem", textAlign: msg.senderType === "visitor" ? "right" : "left" }}>
              <div style={{ background: msg.senderType === "visitor" ? "#0070f3" : "#eee", color: msg.senderType === "visitor" ? "#fff" : "#000", padding: "0.5rem", borderRadius: 8, display: "inline-block", maxWidth: "80%" }}>
                {msg.content}
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#888", textAlign: "center" }}>No messages yet. Say hi!</p>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem" }}>
        <input 
          placeholder="Type a message..." 
          value={message} 
          onChange={(e) => setMessage(e.target.value)} 
          style={{ flex: 1, padding: "0.5rem" }} 
          disabled={!orgId || !name || !email}
        />
        <button type="submit" style={{ padding: "0.5rem 1rem", background: "black", color: "white", border: "none", borderRadius: 4, cursor: "pointer" }} disabled={!message}>
          Send
        </button>
      </form>
    </div>
  );
}