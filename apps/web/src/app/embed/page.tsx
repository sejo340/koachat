"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc";

function ChatWidget() {
  const searchParams = useSearchParams();
  const orgId = searchParams.get("orgId") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [started, setStarted] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages } = trpc.widget.getMessages.useQuery(
    { organizationId: orgId, contactEmail: email },
    { enabled: started && !!orgId && !!email, refetchInterval: 3000 }
  );

  const sendMessage = trpc.widget.sendMessage.useMutation({
    onSuccess: () => {
      setMessage("");
      setStarted(true);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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

  if (!started) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "1.5rem",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: "#fff",
      }}>
        <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "1.25rem" }}>💬 Chat with us</h2>
        <p style={{ color: "#666", fontSize: "0.9rem", margin: "0 0 1.5rem 0" }}>
          We typically reply within a few minutes.
        </p>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <input
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.95rem" }}
            required
          />
          <input
            placeholder="Your email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.95rem" }}
            required
          />
          <input
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.95rem" }}
            required
          />
          <button
            type="submit"
            style={{
              padding: "0.75rem",
              background: "#0070f3",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "0.95rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Start conversation
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: "#fff",
    }}>
      <div style={{
        padding: "1rem",
        background: "#0070f3",
        color: "white",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
      }}>
        <div style={{
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1rem",
        }}>💬</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>KoaChat Support</div>
          <div style={{ fontSize: "0.75rem", opacity: 0.9 }}>We typically reply instantly</div>
        </div>
      </div>

      <div ref={scrollRef} style={{
        flex: 1,
        overflowY: "auto",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        background: "#fafafa",
      }}>
        {messages && messages.length > 0 ? (
          messages.map((msg: any) => (
            <div key={msg.id} style={{
              alignSelf: msg.senderType === "visitor" ? "flex-end" : "flex-start",
              maxWidth: "80%",
            }}>
              <div style={{
                background: msg.senderType === "visitor" ? "#0070f3" : "#e5e7eb",
                color: msg.senderType === "visitor" ? "white" : "#111",
                padding: "0.6rem 0.85rem",
                borderRadius: "12px",
                fontSize: "0.9rem",
                lineHeight: 1.4,
              }}>
                {msg.content}
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#888", textAlign: "center", marginTop: "2rem", fontSize: "0.9rem" }}>
            No messages yet. Say hi! 👋
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{
        padding: "0.75rem",
        borderTop: "1px solid #eee",
        display: "flex",
        gap: "0.5rem",
        background: "white",
      }}>
        <input
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{
            flex: 1,
            padding: "0.6rem 0.85rem",
            borderRadius: "20px",
            border: "1px solid #ddd",
            fontSize: "0.9rem",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.6rem 1rem",
            background: "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "20px",
            fontSize: "0.9rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default function EmbedPage() {
  return (
    <Suspense fallback={<div style={{ padding: "1rem" }}>Loading chat...</div>}>
      <ChatWidget />
    </Suspense>
  );
}