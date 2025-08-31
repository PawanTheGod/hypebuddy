"use client";
import { useState, useRef, useEffect } from "react";
import ParticlesBackground from "./ParticlesBackground";
export default function Home() {
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [personality, setPersonality] = useState("funny");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);
  
  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { sender: "user", text: input }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, personality }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let botMessage = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("}\n");
        for (let i = 0; i < parts.length - 1; i++) {
          const chunk = parts[i] + "}";
          try {
            const parsed = JSON.parse(chunk);
            botMessage += parsed.response || "";
            setMessages((prev) => [
              ...prev.filter((m) => m.sender !== "bot"),
              { sender: "bot", text: botMessage },
            ]);
          } catch {}
        }
        buffer = parts[parts.length - 1];
      }

      if (buffer.trim()) {
        try {
          const parsed = JSON.parse(buffer);
          botMessage += parsed.response || "";
          setMessages((prev) => [
            ...prev.filter((m) => m.sender !== "bot"),
            { sender: "bot", text: botMessage },
          ]);
        } catch {}
      }
    } catch (err) {
      console.error("Error:", err);
      setMessages((prev) => [...prev, { sender: "bot", text: "[Error receiving message]" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="relative z-10">
      <ParticlesBackground />
    <div
      style={{
        background: `radial-gradient(circle at ${mousePos.x}px ${mousePos.y}px, rgba(58, 0, 128, 0.4), rgba(0, 0, 0, 0.9))`,
        transition: "background 0.1s ease",
      }}
      className="flex flex-col items-center justify-center min-h-screen p-4 text-white relative overflow-hidden"
    >
      {/* Luxury blur overlay */}
      <div className="absolute inset-0 backdrop-blur-md bg-black/30 z-0" />

      {/* Content wrapper */}
      <div className="z-10 w-full flex flex-col items-center">
        <h1 className="text-4xl font-extrabold mb-6 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-transparent bg-clip-text animate-pulse">
          🤖 HypeBuddy by PawanTheGod
        </h1>

        <select
          value={personality}
          onChange={(e) => setPersonality(e.target.value)}
          className="mb-4 p-2 rounded-lg bg-gray-800 text-white border border-purple-500 shadow-md"
        >
          <option value="funny">Funny</option>
          <option value="wise">Wise</option>
          <option value="savage">Savage</option>
        </select>

        <div className="w-full max-w-4xl h-[calc(100vh-200)] bg-black bg-opacity-40 p-4 rounded-xl overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-gray-700 mb-4 backdrop-blur-md border border-purple-700 shadow-inner">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-4 max-w-[80%] p-4 rounded-xl break-words flex items-start gap-3 animate-fade-in ${
                msg.sender === "user"
                  ? "bg-blue-500/30 border border-blue-400 ml-auto text-right flex-row-reverse"
                  : "bg-purple-500/30 border border-purple-400 mr-auto text-left shadow-lg"
              }`}
            >
              <img
                src={msg.sender === "user" ? "/user.png" : "/bot.png"}
                alt="avatar"
                className="w-8 h-8 rounded-full ring-2 ring-offset-2 ring-white"
              />
              <span className="text-sm">{msg.text}</span>
            </div>
          ))}
          {isTyping && (
            <div className="mb-4 max-w-[80%] p-4 rounded-xl bg-purple-700/30 mr-auto text-left flex items-center gap-2 animate-pulse">
              <img src="/bot.png" alt="bot" className="w-8 h-8 rounded-full ring-2 ring-purple-400" />
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex w-full max-w-md sticky bottom-4">
          <input
            className="flex-1 p-4 rounded-l-xl bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-gray-400"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            disabled={isTyping}
          />
          <button
            onClick={sendMessage}
            disabled={isTyping}
            className={`p-4 rounded-r-xl ${
              isTyping ? "bg-purple-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
            } text-white font-semibold transition-all duration-200`}
          >
            Send
          </button>
          
        </div>
      </div>
    </div>
    </div>
  );
}
