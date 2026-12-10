"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import Link from "next/link";

export default function InboxPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  // 1. Fetch the list of chat sessions (Inbox)
  const { data: sessions, refetch: refetchInbox } = trpc.organizations.getInbox.useQuery();

  // 2. Fetch the specific thread if one is selected
  const { data: thread, refetch: refetchThread } = trpc.organizations.getThread.useQuery(
    { contactSessionId: selectedSessionId || "" },
    { enabled: !!selectedSessionId }
  );

  // 3. Mutation to send a reply
  const sendReply = trpc.organizations.sendReply.useMutation({
    onSuccess: () => {
      setReplyText("");
      refetchThread(); // Refresh the chat view
      refetchInbox();  // Refresh the inbox list (updates "latest message")
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !replyText) return;
    sendReply.mutate({ contactSessionId: selectedSessionId, message: replyText });
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* LEFT SIDEBAR: Inbox List */}
      <div style={{ width: "300px", borderRight: "1px solid #eee", overflowY: "auto" }}>
        <div style={{ padding: "1rem", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Inbox</h2>
          <Link href="/" style={{ color: "blue" }}>Back</Link>
        </div>
        {sessions?.map((session: any) => (
          <div
            key={session.id}
            onClick={() => setSelectedSessionId(session.id)}
            style={{
              padding: "1rem",
              borderBottom: "1px solid #f0f0f0",
              cursor: "pointer",
              background: selectedSessionId === session.id ? "#f0f9ff" : "white",
            }}
          >
            <div style={{ fontWeight: "bold" }}>{session.name}</div>
            <div style={{ fontSize: "0.8rem", color: "#666" }}>{session.email}</div>
            {session.conversations[0]?.messages[0] && (
              <div style={{ fontSize: "0.8rem", color: "#888", marginTop: "0.5rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {session.conversations[0].messages[0].content}
              </div>
            )}
          </div>
        ))}
        {sessions?.length === 0 && <p style={{ padding: "1rem", color: "#888" }}>No chats yet.</p>}
      </div>

      {/* RIGHT SIDE: Chat Window */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {selectedSessionId && thread ? (
          <>
            <div style={{ padding: "1rem", borderBottom: "1px solid #eee", background: "#f9f9f9" }}>
              <h3 style={{ margin: 0 }}>{thread.name}</h3>
              <span style={{ fontSize: "0.8rem", color: "#666" }}>{thread.email}</span>
            </div>
            
            <div style={{ flex: 1, padding: "1rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {thread.conversations[0]?.messages.map((msg: any) => (
                <div key={msg.id} style={{ alignSelf: msg.senderType === "agent" ? "flex-start" : "flex-end" }}>
                  <div style={{
                    background: msg.senderType === "agent" ? "#eee" : "#0070f3",
                    color: msg.senderType === "agent" ? "black" : "white",
                    padding: "0.75rem",
                    borderRadius: "12px",
                    maxWidth: "70%"
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} style={{ padding: "1rem", borderTop: "1px solid #eee", display: "flex", gap: "0.5rem" }}>
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type a reply..."
                style={{ flex: 1, padding: "0.75rem", borderRadius: "8px", border: "1px solid #ddd" }}
              />
              <button type="submit" style={{ padding: "0.75rem 1.5rem", background: "black", color: "white", border: "none", borderRadius: "8px" }}>
                Reply
              </button>
            </form>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>
            Select a chat from the left to view messages.
          </div>
        )}
      </div>
    </div>
  );
}