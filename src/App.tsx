import { useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Welcome to AI Financial Mentor. Add an OpenRouter API key, then ask a question about budgeting, saving, or financial concepts." }
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    if (!question.trim() || !apiKey.trim() || busy) {
      if (!apiKey.trim()) setError("Enter your OpenRouter API key first.");
      return;
    }
    const q = question.trim();
    const history = [...messages, { role: "user" as const, content: q }];
    setMessages(history);
    setQuestion("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey.trim()}`, "Content-Type": "application/json", "HTTP-Referer": location.origin, "X-Title": "AI Financial Mentor" },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            { role: "system", content: "You are an educational financial mentor. Explain budgeting, saving, debt and investing concepts clearly. Do not guarantee returns or claim to be a licensed financial adviser. Never ask for passwords, account numbers or sensitive personal information." },
            ...history
          ]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `Request failed: ${res.status}`);
      const answer = data?.choices?.[0]?.message?.content;
      if (!answer) throw new Error("No answer received. Try again.");
      setMessages([...history, { role: "assistant", content: answer }]);
    } catch (e) {
      setMessages(history);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return <main style={{maxWidth:900,margin:"40px auto",padding:20,fontFamily:"Arial,sans-serif",color:"#172033"}}>
    <h1>AI Financial Mentor</h1>
    <p>Free testing prototype · OpenRouter BYOK</p>
    <label>OpenRouter API key (kept only in this browser tab)<br/><input type="password" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="sk-or-..." style={{width:"100%",padding:12,marginTop:8,boxSizing:"border-box"}} /></label>
    <section style={{border:"1px solid #ddd",borderRadius:12,padding:16,marginTop:20,minHeight:260}}>
      {messages.map((m,i)=><p key={i}><b>{m.role==="user"?"You":"Mentor"}:</b> {m.content}</p>)}
      {busy&&<p>Mentor is thinking…</p>}
    </section>
    {error&&<p style={{color:"crimson"}}>{error}</p>}
    <form onSubmit={e=>{e.preventDefault();void send();}} style={{display:"flex",gap:8,marginTop:12}}>
      <input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask a financial question…" style={{flex:1,padding:12}} />
      <button disabled={busy} style={{padding:"12px 20px"}}>Send</button>
    </form>
    <small>Educational information only, not personalized investment advice. Verify important decisions independently.</small>
  </main>;
}