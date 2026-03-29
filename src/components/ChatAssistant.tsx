import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../contexts/AuthContext';
import { logActivity } from '../utils/activityLogger';
import { cn } from '../utils/cn';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const ChatAssistant: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hello! I am your MarocLegal AI assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/general-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          history: messages.slice(1) // Exclude initial assistant message
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const data = await response.json();
      const assistantMessage: Message = { role: 'assistant', text: data.text || 'Sorry, I could not generate a response.' };
      setMessages(prev => [...prev, assistantMessage]);

      // Log Activity
      if (user) {
        await logActivity({
          userId: user.uid,
          type: 'chat',
          description: `Question posée à l'assistant: ${input.substring(0, 50)}${input.length > 50 ? '...' : ''}`,
          metadata: { messageLength: input.length }
        });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', text: `Error: ${error.message || "Sorry, an error occurred while processing your request."}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[110]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-80 h-96 bg-[#0a1628] border border-white/10 rounded-lg shadow-2xl flex flex-col overflow-hidden mb-4"
          >
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#06101d]">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#c9a84c]" />
                <span className="font-bold text-sm">Legal Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[80%] p-3 rounded-lg text-sm markdown-content", msg.role === 'user' ? "bg-[#c9a84c] text-[#0a1628]" : "bg-white/10 text-gray-200")}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/10 p-3 rounded-lg">
                    <Loader2 className="w-5 h-5 animate-spin text-[#c9a84c]" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question..."
                className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#c9a84c]"
              />
              <button onClick={handleSend} className="bg-[#c9a84c] text-[#0a1628] p-2 rounded hover:bg-[#b8973b]">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open chat"
        className="bg-[#c9a84c] text-[#0a1628] p-4 rounded-full shadow-lg hover:bg-[#b8973b] transition-all"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    </div>
  );
};
