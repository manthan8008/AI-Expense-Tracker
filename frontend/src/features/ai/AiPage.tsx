import { Bot, Send } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { api } from "../../lib/api";

type Message = { id?: string; role: string; content: string };

export function AiPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("Where am I overspending?");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ messages: Message[] }>("/ai/history").then((data) => setMessages(data.messages));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const userMessage = { role: "user", content: message };
    setMessages((items) => [...items, userMessage]);
    const data = await api<{ answer: string }>("/ai/chat", { method: "POST", body: JSON.stringify({ message }) });
    setMessages((items) => [...items, { role: "assistant", content: data.answer }]);
    setMessage("");
    setBusy(false);
  }

  return (
    <section className="glass rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500 text-white"><Bot size={20} /></div>
        <div>
          <h2 className="text-lg font-bold">AI Assistant</h2>
          <p className="text-sm text-slate-500">Ask about overspending, savings, budgets, and category trends.</p>
        </div>
      </div>
      <div className="mt-6 h-[56vh] space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-white/50 p-4 dark:border-white/10 dark:bg-slate-950/30">
        {messages.map((item, index) => (
          <div className={`max-w-3xl rounded-xl p-3 text-sm ${item.role === "user" ? "ml-auto bg-slate-950 text-white dark:bg-white dark:text-slate-950" : "bg-white dark:bg-white/10"}`} key={item.id ?? index}>
            {item.content}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input className="input" value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className="btn-primary" disabled={busy || !message.trim()}><Send size={16} /> Send</button>
      </form>
    </section>
  );
}
