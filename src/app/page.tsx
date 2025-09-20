"use client";
import { useState, useEffect, useRef } from "react";

type Msg = { id: string; role: "user" | "assistant"; text: string };

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function Page() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { id: uid(), role: "assistant", text: "Hi! I’m your AI assistant. Ask me anything ✨" },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const q = input.trim();
    if (!q) return;
    const userMsg: Msg = { id: uid(), role: "user", text: q };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });

      const data = await res.json();
      const answer = data?.answer ?? "⚠️ No response from AI.";
      const botMsg: Msg = { id: uid(), role: "assistant", text: answer };
      setMessages((m) => [...m, botMsg]);
    } catch (err) {
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: "❌ Error: Could not reach AI." }]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-cyan-100 to-orange-200 flex flex-col">
      
      {/* Navbar */}
      <nav className="bg-white/90 backdrop-blur-md shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-purple-600">AI Chat</h1>
        <div className="space-x-6">
          <button className="text-gray-700 hover:text-purple-600 font-medium">Home</button>
          <button className="text-gray-700 hover:text-purple-600 font-medium">About</button>
          <button className="text-gray-700 hover:text-purple-600 font-medium">Contact</button>
        </div>
      </nav>

      {/* Chatbox */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white/90 backdrop-blur-md rounded-2xl shadow-lg flex flex-col h-[75vh]">
          
          {/* Chat messages */}
          <div className="flex-1 overflow-auto p-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`px-4 py-2 rounded-2xl text-sm max-w-[80%] ${
                    m.role === "user"
                      ? "bg-purple-500 text-white"
                      : "bg-gray-100 text-gray-800 shadow"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-gray-500">Thinking...</div>}
            <div ref={bottomRef} />
          </div>

          {/* Input box */}
          <div className="p-4 border-t bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                placeholder="Type a message and press Enter..."
                className="flex-1 px-4 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              <button
                onClick={send}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-orange-400 text-white font-medium hover:opacity-90 disabled:opacity-60"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
