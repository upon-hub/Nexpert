import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare, Send, Bot, User, Sparkles, X,
  ChevronDown, Loader2, Crown, AlertCircle, RefreshCw
} from 'lucide-react';
import { ChatMessage, StudentProfile } from '../types';
import {
  sendChatMessage,
  getSuggestedPrompts,
  getRemainingRequests,
  ChatResponse
} from '../services/aiChatService';
import { subscriptionService } from '../services/userSettingsService';

interface AIChatbotProps {
  userId: string;
  studentProfile?: StudentProfile;
  isOpen: boolean;
  onClose: () => void;
}

const AIChatbot: React.FC<AIChatbotProps> = ({ userId, studentProfile, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const userTier = subscriptionService.getSubscriptionTier(userId);
  const isPremium = userTier !== 'free';
  const remainingRequests = getRemainingRequests(userId, userTier);
  const suggestedPrompts = getSuggestedPrompts(studentProfile);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    setError(null);
    setShowSuggestions(false);

    // Add user message
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response: ChatResponse = await sendChatMessage({
        userId,
        messages,
        newMessage: text,
        studentProfile,
        preferredModel: 'auto',
        userTier
      });

      if (response.success) {
        const assistantMessage: ChatMessage = {
          id: `msg_${Date.now()}_response`,
          role: 'assistant',
          content: response.message,
          timestamp: new Date().toISOString(),
          model: response.model
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        setError(response.error || 'Failed to get response');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSend(prompt);
  };

  const clearChat = () => {
    setMessages([]);
    setShowSuggestions(true);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 md:p-5 pointer-events-none">
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 flex flex-col max-h-[80vh] pointer-events-auto animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-medium text-indigo-950 flex items-center gap-2">
                Nexpert AI
                {isPremium && <Crown className="w-4 h-4 text-amber-500" />}
              </h3>
              <p className="text-xs text-slate-400">
                {remainingRequests} requests remaining today
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearChat}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              title="Clear chat"
            >
              <RefreshCw className="w-5 h-5 text-slate-400" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[300px]">
          {messages.length === 0 && showSuggestions && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-indigo-600" />
                </div>
                <h4 className="font-medium text-indigo-950 mb-2">How can I help you today?</h4>
                <p className="text-sm text-slate-500">
                  Ask me anything about your academic journey
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Suggested Questions</p>
                {suggestedPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(prompt)}
                    className="w-full p-4 bg-slate-50 hover:bg-indigo-50 rounded-2xl text-left text-sm text-slate-700 hover:text-indigo-700 transition-colors border border-transparent hover:border-indigo-200"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-indigo-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] p-4 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-md'
                    : 'bg-slate-100 text-slate-800 rounded-bl-md'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.model && message.role === 'assistant' && (
                  <p className="text-xs mt-2 opacity-60">
                    via {message.model === 'gemini' ? 'Google Gemini' : 'ChatGPT'}
                  </p>
                )}
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="bg-slate-100 p-4 rounded-2xl rounded-bl-md">
                <div className="flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-2xl border border-red-200">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-red-700">{error}</p>
                {!isPremium && error.includes('limit') && (
                  <button className="text-xs text-red-600 underline mt-2">
                    Upgrade to Premium for more requests
                  </button>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything about your academic journey..."
              className="flex-1 px-4 py-3 bg-slate-50 rounded-xl border border-slate-100 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none text-sm"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="p-3 bg-indigo-600 text-white rounded-xl hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          {!isPremium && (
            <div className="mt-4 p-3 bg-amber-50 rounded-xl flex items-center gap-3">
              <Crown className="w-5 h-5 text-amber-600" />
              <div className="flex-1">
                <p className="text-xs text-amber-800 font-medium">
                  You're on the Free plan with limited AI access
                </p>
              </div>
              <button className="text-xs text-amber-700 font-medium hover:underline">
                Upgrade
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Floating chat button component
export const ChatButton: React.FC<{ onClick: () => void; hasUnread?: boolean }> = ({ onClick, hasUnread }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-full shadow-sm hover:scale-110 transition-all flex items-center justify-center z-40"
    >
      <MessageSquare className="w-6 h-6" />
      {hasUnread && (
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
      )}
    </button>
  );
};

export default AIChatbot;
