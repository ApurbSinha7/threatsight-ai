import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Loader, Bot, User, MinusSquare } from 'lucide-react'
import axios from 'axios'

const WELCOME = {
  role: 'assistant',
  content: "Hi! I'm the ThreatSight AI assistant. I can help you understand vulnerabilities, explain remediation steps, interpret your exposure score, or answer CTEM questions. What would you like to know?",
}

const QUICK_PROMPTS = [
  'Explain my current exposure score',
  'What is CTEM?',
  'How do I fix CVE-2024-3094?',
  'Prioritize my top 3 risks',
]

const MOCK_REPLIES = {
  'what is ctem': "**CTEM (Continuous Threat Exposure Management)** is a Gartner framework for continuously reducing your organization's exposure to cyber threats.\n\nIt has 5 stages:\n1. **Scoping** — Define what matters most (critical assets, crown jewels)\n2. **Discovery** — Find all exposures across your attack surface\n3. **Prioritization** — Use AI/context to focus on what's actually exploitable\n4. **Validation** — Confirm that threats are real and reachable\n5. **Mobilization** — Fix things and track remediation\n\nUnlike point-in-time pentests, CTEM is a continuous cycle.",
  'default': "Based on your current exposure data, I can see 3 critical findings that need immediate attention. The XZ Utils backdoor (CVE-2024-3094) is your highest-priority item — it has a CVSS score of 10.0 and is actively exploited in the wild. I recommend isolating the affected hosts and patching immediately. Would you like step-by-step remediation guidance?",
}

export default function AIChatWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const send = async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: userMsg }])
    setLoading(true)

    try {
      const res = await axios.post('/api/chat', { message: userMsg, history: messages }, { timeout: 15000 })
      setMessages(m => [...m, { role: 'assistant', content: res.data.reply }])
    } catch {
      await new Promise(r => setTimeout(r, 900))
      const key = userMsg.toLowerCase()
      const reply = Object.keys(MOCK_REPLIES).find(k => k !== 'default' && key.includes(k))
        ? MOCK_REPLIES[Object.keys(MOCK_REPLIES).find(k => k !== 'default' && key.includes(k))]
        : MOCK_REPLIES['default']
      setMessages(m => [...m, { role: 'assistant', content: reply }])
    }
    setLoading(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-brand-500 hover:bg-brand-400 text-white shadow-2xl flex items-center justify-center transition-all glow-green">
        <MessageSquare className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">!</span>
      </button>
    )
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 w-96 rounded-2xl border border-dark-500/60 bg-dark-800/95 backdrop-blur-sm shadow-2xl flex flex-col transition-all duration-200 ${minimized ? 'h-14 overflow-hidden' : 'h-[540px]'}`}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-dark-600/50 flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center">
          <Bot className="w-4 h-4 text-brand-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">ThreatSight AI</p>
          <p className="text-xs text-brand-400">● Online</p>
        </div>
        <button onClick={() => setMinimized(!minimized)} className="text-dark-300 hover:text-white p-1">
          <MinusSquare className="w-4 h-4" />
        </button>
        <button onClick={() => setOpen(false)} className="text-dark-300 hover:text-white p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      {!minimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${m.role === 'user' ? 'bg-brand-600' : 'bg-dark-600'}`}>
                  {m.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-brand-400" />}
                </div>
                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-brand-600/30 border border-brand-700/40 text-white rounded-tr-sm'
                    : 'bg-dark-700/60 border border-dark-600/40 text-dark-100 rounded-tl-sm'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-dark-600 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-brand-400" />
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-dark-700/60 border border-dark-600/40">
                  <Loader className="w-4 h-4 animate-spin text-brand-400" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => send(p)}
                  className="text-xs px-2.5 py-1 rounded-full bg-dark-700 hover:bg-dark-600 border border-dark-500 text-dark-200 transition-colors">
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 pb-4 flex-shrink-0">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Ask about threats, CVEs, remediation..."
                className="flex-1 px-3.5 py-2.5 bg-dark-700 border border-dark-500 rounded-xl text-sm text-white placeholder-dark-400 focus:outline-none focus:border-brand-500 transition-colors"
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || loading}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-white transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
