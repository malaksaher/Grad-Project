import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

export default function ChatPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hey! Thanks for reaching out, I'm glad to help! Describe your car problem and I'll do my best to diagnose it." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    setUser(savedUser);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { from: "user", text: userMessage }]);
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          question: userMessage,
          session_id: user?.id?.toString() || "guest"
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { from: "bot", text: data.answer }]);
      } else {
        setMessages(prev => [...prev, { from: "bot", text: "Sorry, I couldn't process that. Please try again." }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { from: "bot", text: "Could not connect to the chat server. Make sure both servers are running." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <div className="flex items-center gap-3 p-4 bg-white shadow-sm">
        <button onClick={() => navigate("/explore")} className="p-2 rounded-full hover:bg-gray-200">
          <ArrowLeft size={20} />
        </button>
        <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center">
          🤖
        </div>
        <span className="font-semibold">CarCareX Assistant</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => (
          msg.from === "bot" ? (
            <div key={i} className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-sm flex-shrink-0">🤖</div>
              <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl max-w-[75%]">{msg.text}</div>
            </div>
          ) : (
            <div key={i} className="flex justify-end items-start gap-2">
              <div className="bg-blue-700 text-white px-4 py-2 rounded-2xl max-w-[75%]">{msg.text}</div>
              <img src={user?.image || "https://via.placeholder.com/32"} alt="User" className="w-8 h-8 rounded-full object-cover flex-shrink-0"/>
            </div>
          )
        ))}
        {loading && (
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-sm">🤖</div>
            <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl">Thinking...</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 bg-white border-t">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Describe your car problem..."
            className="flex-1 px-4 py-2 rounded-full border outline-none focus:ring-2 focus:ring-blue-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="bg-blue-700 text-white px-4 py-2 rounded-full hover:bg-blue-800 transition disabled:opacity-50"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}