import { useState, useRef, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { MessageCircle, X, ArrowUp, Cpu, Zap, Briefcase, Mail, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Mark } from './print';

const questions = [
  { text: 'What does Ayush build and ship?', icon: Zap, label: 'What I Ship' },
  { text: 'Why should a founder hire Ayush?', icon: Briefcase, label: 'Founder Fit' },
  { text: "What's his tech stack and AI approach?", icon: Cpu, label: 'Tech & AI' },
  { text: 'Book a 30-min call with Ayush', icon: Mail, label: 'Book a Call' },
];

export default function CappyBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const atBottom = useRef(true);
  const { messages, sendMessage, setMessages, status, stop, clearError } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const busy = status === 'streaming' || status === 'submitted';

  useEffect(() => {
    if (open && matchMedia('(pointer:fine)').matches) field.current?.focus();
  }, [open]);
  useEffect(() => {
    if (log.current && messages.length && atBottom.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, messages, status]);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  function submit(text: string) {
    if (!text.trim() || busy) return;
    atBottom.current = true;
    void sendMessage({ text: text.trim() });
    setInput('');
  }

  return (
    <div className="assistant" onKeyDown={e => { if (e.key === 'Escape') close(); }}>
      <button className="chat-toggle" ref={toggle} aria-expanded={open} aria-label="Toggle CappyBot" onClick={() => setOpen(!open)}>
        {open ? <X /> : <MessageCircle />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label="CappyBot" className="chat"
            initial={{ opacity: 0, scale: .94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: .94, y: 10 }} transition={{ duration: .2 }}>
            <header>
              <img width="44" height="44" src="/profile-comp.png" alt="" />
              <div><h2>CappyBot <Mark /></h2><span className="caption">Portfolio assistant</span></div>
              <button aria-label="Reset chat" title="Reset chat" onClick={() => {
                void stop();
                clearError();
                setMessages([]);
                setInput('');
              }}><RotateCcw size={17} /></button>
              <button aria-label="Close chat" onClick={close}><X size={20} /></button>
            </header>
            <div className="messages" role="log" ref={log} onScroll={event => {
              const box = event.currentTarget;
              atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
            }}>
              {!messages.length && (
                <>
                  <h3>Hey, I’m CappyBot — Ayush’s AI assistant.</h3>
                  <p>Ayush is CTO at Kakiyo. He runs kakiyo.com at 5M+ requests/day — 40M+ row migration, ~90% fewer errors, infra $1,200/mo → $200/mo — and still ships product end-to-end (MemContext, Zenox, Plnr).</p>
                  <p>Ask me about his work, what he’s built, why founders hire him, or just say what you’re building and I’ll forward it to him directly.</p>
                  <span className="caption">I can help you with</span>
                  <div className="prompts">
                    {questions.map(({ text, icon: Icon, label }) => (
                      <button key={label} title={text} onClick={() => submit(text)}><Icon size={17} />{label}</button>
                    ))}
                  </div>
                </>
              )}
              {messages.map(message => (
                <div key={message.id} className={`bubble ${message.role}`}>
                  {message.parts.map((part, i) => {
                    if (part.type === 'text') {
                      return <ReactMarkdown key={i} remarkPlugins={[remarkGfm]} components={{
                        a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
                      }}>{part.text}</ReactMarkdown>;
                    }
                    if ('output' in part && part.output && typeof part.output === 'object' && 'message' in part.output && typeof part.output.message === 'string') {
                      return <p key={i}>{part.output.message}</p>;
                    }
                    return null;
                  })}
                </div>
              ))}
              {busy && messages.at(-1)?.role !== 'assistant' && <span className="caption animate-pulse">Thinking…</span>}
              {status === 'error' && <p role="alert">CappyBot is unavailable right now. Reach Ayush at <a href="mailto:hi@aysh.me">hi@aysh.me</a>.</p>}
            </div>
            <form onSubmit={e => { e.preventDefault(); submit(input); }}>
              <input ref={field} value={input} onChange={e => setInput(e.target.value)} placeholder="Ask anything..." aria-label="Ask CappyBot" maxLength={2000} />
              <button disabled={busy || !input.trim()} aria-label="Send message"><ArrowUp size={20} /></button>
            </form>
            <small>Powered by AI · Grok 4.3 via OpenRouter</small>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
