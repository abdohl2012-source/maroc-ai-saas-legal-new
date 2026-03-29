import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2, MessageSquare, Zap, Brain } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../utils/cn';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  contractId: string;
  contractName: string;
}

export const ChatModal: React.FC<ChatModalProps> = ({ isOpen, onClose, contractId, contractName }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: `Hello! I am your **MarocLegal AI Assistant**. I've analyzed "${contractName}". How can I help you understand its legal implications today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'fast' | 'thinking'>('fast');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/fast-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          message: userMessage,
          history: messages.slice(1), // Exclude initial AI message
          mode
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.text }]);
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${error.message || "I encountered an error while processing your request. Please try again later."}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              className="relative w-full max-w-2xl h-[80vh] sm:h-[650px] bg-[#050505] border border-white/5 sm:rounded-[3rem] shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-white/[0.02] rounded-2xl flex items-center justify-center border border-white/5 shadow-xl">
                    <Bot className="w-7 h-7 text-white opacity-20" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-2xl tracking-tighter leading-none mb-1">Legal Assistant..</h3>
                    <p className="text-[9px] text-gray-800 font-black uppercase tracking-[0.3em] truncate max-w-[200px]">Context: {contractName}</p>
                  </div>
                </div>
                
                <div className="hidden sm:flex items-center gap-2 bg-white/[0.02] p-1.5 rounded-2xl border border-white/5">
                  <button
                    onClick={() => setMode('fast')}
                    className={cn(
                      "flex items-center gap-3 px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                      mode === 'fast' ? "bg-white text-black shadow-2xl shadow-white/10" : "text-gray-800 hover:text-white"
                    )}
                  >
                    <Zap className={cn("w-3.5 h-3.5", mode === 'fast' ? "text-black" : "opacity-20")} />
                    Fast
                  </button>
                  <button
                    onClick={() => setMode('thinking')}
                    className={cn(
                      "flex items-center gap-3 px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                      mode === 'thinking' ? "bg-white text-black shadow-2xl shadow-white/10" : "text-gray-800 hover:text-white"
                    )}
                  >
                    <Brain className={cn("w-3.5 h-3.5", mode === 'thinking' ? "text-black" : "opacity-20")} />
                    Thinking
                  </button>
                </div>

                <button 
                  onClick={onClose}
                  className="p-3 text-gray-800 hover:text-white hover:bg-white/5 rounded-2xl transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-8 space-y-10 scrollbar-thin scrollbar-thumb-white/5 custom-scrollbar">
                {messages.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex gap-6 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}>
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all shadow-xl",
                      msg.role === 'user' ? "bg-white text-black border-white" : "bg-white/[0.02] text-white border-white/5"
                    )}>
                      {msg.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6 opacity-20" />}
                    </div>
                    <div className={cn(
                      "p-6 rounded-[2rem] text-sm leading-relaxed font-medium markdown-content",
                      msg.role === 'user' 
                        ? "bg-white text-black rounded-tr-none shadow-2xl shadow-white/5" 
                        : "bg-white/[0.02] text-gray-700 border border-white/5 rounded-tl-none"
                    )}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-6 mr-auto max-w-[85%]">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.02] text-white flex items-center justify-center shrink-0 border border-white/5 shadow-xl">
                      <Bot className="w-6 h-6 opacity-20" />
                    </div>
                    <div className={cn(
                      "bg-white/[0.02] border p-6 rounded-[2rem] rounded-tl-none flex items-center gap-5 transition-all",
                      mode === 'thinking' ? "border-white/10 shadow-2xl shadow-white/5" : "border-white/5"
                    )}>
                      <div className="relative">
                        <Loader2 className={cn(
                          "w-4 h-4 animate-spin",
                          mode === 'thinking' ? "text-white" : "text-gray-800"
                        )} />
                        {mode === 'thinking' && (
                          <motion.div 
                            animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0.8, 0.3] }}
                            transition={{ repeat: Infinity, duration: 2.5 }}
                            className="absolute inset-0 bg-white/20 blur-md rounded-full"
                          />
                        )}
                      </div>
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.3em]",
                        mode === 'thinking' ? "text-white" : "text-gray-800"
                      )}>
                        {mode === 'thinking' ? 'Deep Legal Reasoning..' : 'Thinking..'}
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="p-8 bg-white/[0.01] border-t border-white/5">
                <div className="relative group">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question about this contract.."
                    className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] pl-8 pr-20 py-6 text-sm text-white focus:outline-none focus:border-white/10 transition-all font-medium placeholder:text-gray-800"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-white text-black rounded-2xl hover:bg-gray-200 transition-all disabled:opacity-20 shadow-2xl shadow-white/5"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center justify-center gap-6 mt-6">
                  <p className="text-[9px] text-gray-800 uppercase tracking-[0.4em] font-black">
                    {mode === 'fast' 
                      ? 'AI Assistant • Low Latency' 
                      : 'AI Assistant • Deep Thinking Enabled'}
                  </p>
                  <div className="sm:hidden flex items-center gap-4">
                    <button 
                      type="button"
                      onClick={() => setMode(mode === 'fast' ? 'thinking' : 'fast')}
                      className="text-[9px] font-black uppercase tracking-[0.3em] text-white underline underline-offset-4"
                    >
                      Switch to {mode === 'fast' ? 'Thinking' : 'Fast'}..
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
