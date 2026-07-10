import React, { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Send, 
  Dumbbell, 
  Compass, 
  User 
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: Date;
}

export const Coach: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'coach',
      text: "### 👋 Welcome to your Personal AI Fitness Coach!\n\nI can help you build custom workout splits, correct your technique, calculate caloric targets, provide weight loss and muscle building plans, or help with mobility and recovery.\n\nChoose one of the **quick prompts** below or ask me anything directly!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { label: '🏋️ Form & Technique', query: 'What are the best guidelines for maintaining proper exercise technique and form?' },
    { label: '📅 Workout Plan', query: 'How should I structure a balanced 4-day workout plan?' },
    { label: '🔥 Weight Loss Plan', query: 'Explain the nutrition and training guidelines for weight loss.' },
    { label: '💪 Muscle Hypertrophy', query: 'What are the main training and diet principles for building muscle?' },
    { label: '🥗 Nutrition Tips', query: 'Can you provide basic macronutrient and hydration nutrition tips?' },
    { label: '🥱 Active Recovery', query: 'How do I optimize my post-workout recovery and sleep?' },
    { label: '🛡️ Injury Prevention', query: 'What strategies prevent injuries and joint pain during lifting?' },
    { label: '🌟 Daily Motivation', query: 'Give me some daily fitness motivation to get me moving today!' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.sendChatMessage(text);
      
      const coachMsg: Message = {
        id: Math.random().toString(),
        sender: 'coach',
        text: response.response,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, coachMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: Math.random().toString(),
        sender: 'coach',
        text: "⚠️ **Connection Error**: I could not reach the coaching server. Please check your internet connection or verify the FastAPI server is running.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const formatMessageText = (text: string) => {
    // Basic Markdown formatting helper for coach text in UI
    const lines = text.split('\n');
    return lines.map((line, index) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('### ')) {
        return <h4 key={index} className="text-sm font-extrabold text-emerald-500 mt-3 mb-1.5 first:mt-0">{trimmed.replace('### ', '')}</h4>;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={index} className="text-base font-black text-emerald-500 mt-4 mb-2">{trimmed.replace('## ', '')}</h3>;
      }
      
      // Quotes / alerts
      if (trimmed.startsWith('> [!NOTE]') || trimmed.startsWith('> [!IMPORTANT]')) {
        return null; // hide tag
      }
      if (trimmed.startsWith('> ')) {
        return <blockquote key={index} className="border-l-4 border-l-emerald-500 pl-3 italic text-zinc-500 my-2 text-xs bg-zinc-50 dark:bg-zinc-950 p-2 rounded-r-lg">{trimmed.replace('> ', '').replace(/"/g, '')}</blockquote>;
      }

      // Bullet points
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const content = trimmed.substring(2);
        return (
          <li key={index} className="ml-4 list-disc text-xs text-zinc-600 dark:text-zinc-400 my-0.5 leading-relaxed">
            {renderInlineMarkdown(content)}
          </li>
        );
      }
      
      // Ordered points
      if (/^\d+\.\s/.test(trimmed)) {
        const content = trimmed.replace(/^\d+\.\s/, '');
        return (
          <li key={index} className="ml-4 list-decimal text-xs text-zinc-600 dark:text-zinc-400 my-0.5 leading-relaxed">
            {renderInlineMarkdown(content)}
          </li>
        );
      }

      if (trimmed === '') {
        return <div key={index} className="h-2" />;
      }

      return <p key={index} className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed my-1">{renderInlineMarkdown(line)}</p>;
    });
  };

  const renderInlineMarkdown = (text: string) => {
    // Bold matching **text** -> strong
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-bold text-zinc-900 dark:text-white">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] md:h-[calc(100vh-80px)] fade-in">
      
      {/* Quick Suggestions - Side Panel */}
      <div className="lg:col-span-4 lg:flex flex-col gap-4 hidden overflow-y-auto pr-2">
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-emerald-500" />
            <h3 className="font-extrabold text-sm">Suggested Topics</h3>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Tap a quick topic to receive expert guidance on exercise programming, biomechanics, or recovery.
          </p>
          <div className="flex flex-col gap-2.5">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt.query)}
                className="w-full text-left p-3 rounded-xl bg-zinc-100/50 dark:bg-zinc-800/40 border border-zinc-200/30 dark:border-zinc-800/30 hover:border-emerald-500/30 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-all duration-150"
              >
                {prompt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-8 flex flex-col glass-card overflow-hidden">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/30">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 text-emerald-500 p-2 rounded-xl">
              <Dumbbell className="h-5 w-5 animate-pulse-slow" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                AI Fitness Coach
                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider scale-90">
                  Online
                </span>
              </h3>
              <p className="text-[10px] text-zinc-400">Powered by Gemini AI Engine</p>
            </div>
          </div>
          <button 
            onClick={() => setMessages([messages[0]])}
            className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            Clear Chat
          </button>
        </div>

        {/* Message Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* Quick suggestions display for mobile screen size */}
          <div className="lg:hidden flex flex-wrap gap-2 mb-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            {quickPrompts.slice(0, 4).map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt.query)}
                className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-800 text-[10px] font-semibold text-zinc-600 dark:text-zinc-400"
              >
                {prompt.label}
              </button>
            ))}
          </div>

          {messages.map((msg) => {
            const isCoach = msg.sender === 'coach';
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isCoach ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isCoach 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' 
                    : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}>
                  {isCoach ? <Dumbbell className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl text-xs space-y-1 ${
                  isCoach 
                    ? 'bg-zinc-100/80 dark:bg-zinc-800/40 text-zinc-800 dark:text-zinc-200 rounded-tl-sm' 
                    : 'bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-tr-sm shadow-sm'
                }`}>
                  {isCoach ? (
                    <div>{formatMessageText(msg.text)}</div>
                  ) : (
                    <p className="leading-relaxed">{msg.text}</p>
                  )}
                  <div className={`text-[9px] mt-1 ${isCoach ? 'text-zinc-400' : 'text-emerald-200'} text-right`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator Bubble */}
          {loading && (
            <div className="flex gap-3 mr-auto max-w-[85%]">
              <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 border bg-emerald-500/10 border-emerald-500/20 text-emerald-500">
                <Dumbbell className="h-4 w-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-sm bg-zinc-100/80 dark:bg-zinc-800/40 text-zinc-400 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Console */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask questions about techniques, programs, calorie counting..."
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-xs text-zinc-700 dark:text-zinc-300"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-emerald-500 hover:bg-emerald-600 text-white p-3 rounded-xl shadow-md disabled:opacity-50 transition-all duration-150 shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

    </div>
  );
};
export default Coach;
