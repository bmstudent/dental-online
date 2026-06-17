import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, User, Sparkles, MessageSquare, ShieldAlert, Heart, RefreshCw } from "lucide-react";
import { ConsultingMessage } from "../types";

export default function ConsultationView() {
  const [messages, setMessages] = useState<ConsultingMessage[]>([
    {
      id: "init_1",
      sender: "bot",
      text: "Sizga hayrli kun! Men Maison de Dentiste klinikasining sun'iy intellektga asoslangan tibbiy yordamchisiman. Tish parvarishi yoki davolash bo'yicha qanday savolingiz bor?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick prepopulated questions
  const quickQuestions = [
    "Qanday qilib tish emalini himoya qilish mumkin?",
    "Braces (tish tekkislagich) necha yoshda taqiladi?",
    "Maison de Dentiste qaysi muolajalarni taklif qiladi?",
    "Tish kariesini oldini olish usullari qanday?"
  ];

  // Auto scroll to message bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ConsultingMessage = {
      id: `msg_user_${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map(m => ({
            role: m.sender === "user" ? "user" : "model",
            text: m.text
          }))
        })
      });

      const data = await response.json();
      
      const botMsg: ConsultingMessage = {
        id: `msg_bot_${Date.now()}`,
        sender: "bot",
        text: data.text || "Kechirasiz, muammo yuz berdi. Iltimos qaytadan urining.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ConsultingMessage = {
        id: `msg_bot_${Date.now()}`,
        sender: "bot",
        text: "Hozirda tarmoq ulanishida nosozlik bor. Iltimos, keyinroq sinab ko'ring.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 p-4 rounded-3xl font-sans overflow-hidden">
      
      {/* Header Banner representing "Your Real-time Consultations" */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-2xl shadow-sm mb-4 shrink-0 flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300 animate-bounce" />
            <span className="text-xs font-bold tracking-wider uppercase font-display">Your Real-time Consultations</span>
          </div>
          <h2 className="text-sm font-bold font-display">Tibbiy AI Maslahatchi</h2>
          <p className="text-[10px] text-blue-100 font-light">Tish muammolari bo'yicha tezkor javoblar</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-blue-500/30 flex items-center justify-center border border-white/20">
          <Bot className="w-5 h-5 text-blue-200 animate-pulse-slow" />
        </div>
      </div>

      {/* Messages Scrolling Grid */}
      <div className="flex-1 overflow-y-auto px-1 space-y-3 mb-3 pr-1 scrollbar-thin">
        {messages.map((m) => {
          const isBot = m.sender === "bot";
          return (
            <div 
              key={m.id}
              className={`flex gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
            >
              {isBot && (
                <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 shadow-xs border border-blue-200">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div 
                className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed relative shadow-xs border ${
                  isBot 
                    ? "bg-white text-slate-800 rounded-tl-none border-slate-100" 
                    : "bg-blue-600 text-white rounded-tr-none border-blue-700"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div className={`text-[8px] mt-1.5 text-right ${isBot ? "text-slate-400" : "text-blue-200"}`}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white rounded-2xl rounded-tl-none p-4 text-xs border border-slate-100 shadow-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Quick Suggestions Box */}
      {messages.length < 3 && !loading && (
        <div className="mb-3 shrink-0">
          <span className="text-[9px] font-bold text-slate-400 block mb-1.5 uppercase tracking-wide">Tezkor savollar:</span>
          <div className="flex flex-col gap-1">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-left text-[10px] p-2 bg-white rounded-xl border border-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all text-ellipsis overflow-hidden whitespace-nowrap"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input panel */}
      <div className="flex items-center gap-2 border-t border-slate-100 pt-3 shrink-0">
        <input 
          type="text" 
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend(inputVal);
          }}
          placeholder="Savolingizni yozing..."
          className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-0 shadow-inner"
        />
        <button
          onClick={() => handleSend(inputVal)}
          disabled={!inputVal.trim() || loading}
          className="w-10 h-10 shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-40 shadow-md shadow-blue-500/10"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
