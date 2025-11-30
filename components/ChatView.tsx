import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage, MessageRole } from '../types';
import { streamChatResponse } from '../services/geminiService';

const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageRole.MODEL,
      content: "Hello! I'm Nexus. How can I assist you today?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const modelMsgId = (Date.now() + 1).toString();
    const modelMsg: ChatMessage = {
      id: modelMsgId,
      role: MessageRole.MODEL,
      content: '',
      timestamp: Date.now(),
      isLoading: true
    };

    setMessages(prev => [...prev, modelMsg]);

    try {
      // Construct history for API
      const history = messages.map(m => ({
        role: m.role === MessageRole.USER ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      let accumulatedText = '';
      
      await streamChatResponse(history, userMsg.content, (chunk) => {
        accumulatedText += chunk;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === modelMsgId 
              ? { ...msg, content: accumulatedText, isLoading: false } 
              : msg
          )
        );
      });
    } catch (error) {
      setMessages(prev => [
        ...prev, 
        { 
          id: Date.now().toString(), 
          role: MessageRole.SYSTEM, 
          content: "Sorry, I encountered an error connecting to Gemini.", 
          timestamp: Date.now() 
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      {/* Abstract Background Element */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="px-8 py-6 border-b border-white/5 bg-background/50 backdrop-blur-sm z-10">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="text-yellow-400" size={20} />
          AI Assistant
        </h1>
        <p className="text-gray-400 text-sm mt-1">Chatting with Gemini 2.5 Flash</p>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-4 ${msg.role === MessageRole.USER ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === MessageRole.USER ? 'bg-white/10' : 'bg-primary/20'
            }`}>
              {msg.role === MessageRole.USER ? <User size={20} /> : <Bot size={20} className="text-primary" />}
            </div>
            
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === MessageRole.USER 
                ? 'bg-primary text-white' 
                : msg.role === MessageRole.SYSTEM 
                  ? 'bg-red-500/10 text-red-200 border border-red-500/20'
                  : 'bg-surface border border-white/5 text-gray-200'
            }`}>
              {msg.isLoading && !msg.content ? (
                <Loader2 className="animate-spin text-primary" size={20} />
              ) : (
                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-background border-t border-white/5">
        <div className="max-w-4xl mx-auto relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..."
            className="w-full bg-surface border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-lg shadow-black/20"
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-3 p-2 bg-primary rounded-xl text-white hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-primary transition-colors"
          >
            {isTyping ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatView;