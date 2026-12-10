"use client";

import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";

export default function ChatPage() {
  const [orgId, setOrgId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Ref for auto-scrolling the message container
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch messages — auto-refreshes every 3 seconds to show agent replies
  const { data: messages, refetch: refetchMessages } = trpc.widget.getMessages.useQuery(
    { organizationId: orgId, contactEmail: email },
    { enabled: !!orgId && !!email, refetchInterval: 3000 }
  );

  // Auto-scroll to the bottom whenever new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif", padding: "1rem" }}>
      <h1>💬 KoaChat Widget (Same Origin - No CORS!)</h1>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem", borderBottom: "1px solid #eee", paddingBottom: "1rem" }}>
        <input placeholder="Organization ID (from Neon)" value={orgId} onChange={(e) => setOrgId(e.target.value)} style={{ padding: "0.5rem" }} />
        <input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: "0.5rem" }} />
        <input placeholder="Your Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: "0.5rem" }} />
      </div>

      <div ref={scrollRef} style={{ height: 300, overflowY: "auto", border: "1px solid #eee", padding: "1rem", marginBottom: "1rem", background: "#f9f9f9", borderRadius: 8 }}>
        {messages && messages.length > 0 ? (
          messages.map((msg: any) => (
            <div key={msg.id} style={{ marginBottom: "0.5rem", textAlign: msg.senderType === "visitor" ? "right" : "left" }}>
              <div style={{ background: msg.senderType === "visitor" ? "#0070f3" : "#e0e0e0", color: msg.senderType === "visitor" ? "#fff" : "#000", padding: "0.75rem", borderRadius: 12, display: "inline-block", maxWidth: "80%", textAlign: "left" }}>
                {msg.content}
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#888", textAlign: "center", marginTop: "2rem" }}>No messages yet. Say hi!</p>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem" }}>
        <input 
          placeholder="Type a message..." 
          value={message} 
          onChange={(e) => setMessage(e.target.value)} 
          style={{ flex: 1, padding: "0.75rem", borderRadius: 8, border: "1px solid #ddd" }} 
          disabled={!orgId || !name || !email}
        />
        <button type="submit" style={{ padding: "0.75rem 1.5rem", background: "black", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }} disabled={!message}>
          Send
        </button>
      </form>
    </div>
  );
}