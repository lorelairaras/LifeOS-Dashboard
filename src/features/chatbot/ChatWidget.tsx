import { useState, useRef, useEffect, useCallback } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'
import { greeting, quickReplies, matchAnswer } from '@/features/chatbot/chatbotData'

interface Message {
  id: number
  role: 'bot' | 'user'
  text: string
}

let nextId = 1
const makeMsg = (role: Message['role'], text: string): Message => ({ id: nextId++, role, text })

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([makeMsg('bot', greeting)])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  // Scroll to the latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, open])

  // Focus the input when the panel opens; close on Escape
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const send = useCallback((raw: string) => {
    const text = raw.trim()
    if (!text) return
    setMessages((prev) => [...prev, makeMsg('user', text), makeMsg('bot', matchAnswer(text))])
    setInput('')
  }, [])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    send(input)
  }

  return (
    <>
      {/* Launcher button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? 'Close chat' : 'Open chat'}
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-ro-pink text-on-accent shadow-lg shadow-ro-pink/30 transition-colors hover:bg-ro-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ro-pink"
      >
        {open ? <X size={20} aria-hidden="true" /> : <MessageCircle size={20} aria-hidden="true" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          id="chat-panel"
          role="dialog"
          aria-label="LifeOS demo assistant"
          className="fixed bottom-20 right-5 z-50 flex h-[28rem] w-[20rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-panel border border-ro-pink/20 bg-ro-card shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-ro-pink/10 bg-ro-surface px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ro-pri">LifeOS Assistant</p>
              <p className="text-xs text-ro-muted">Scripted demo</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-ro-muted transition-colors hover:bg-ro-card hover:text-ro-pri"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
            aria-live="polite"
            aria-atomic="false"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <p
                  className={
                    m.role === 'user'
                      ? 'max-w-[85%] rounded-panel rounded-br-sm bg-ro-pink/20 px-3 py-2 text-xs leading-relaxed text-ro-pri'
                      : 'max-w-[85%] rounded-panel rounded-bl-sm border border-ro-pink/10 bg-ro-surface px-3 py-2 text-xs leading-relaxed text-ro-sec'
                  }
                >
                  {m.text}
                </p>
              </div>
            ))}

            {/* Quick replies (only before the visitor has asked anything) */}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="rounded-full border border-ro-pink/25 bg-ro-surface px-2.5 py-1 text-xs text-ro-sec transition-colors hover:border-ro-pink/40 hover:text-ro-pri"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-ro-pink/10 bg-ro-surface px-3 py-2.5"
          >
            <label htmlFor="chat-input" className="sr-only">
              Type a message
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about LifeOS..."
              autoComplete="off"
              className="ro-input flex-1 rounded-lg px-3 py-2 text-xs"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ro-pink/15 text-ro-pink transition-colors hover:bg-ro-pink/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={14} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
