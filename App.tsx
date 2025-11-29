import React, { useState, useRef, useEffect, useCallback } from 'react';
import { geminiService } from './services/geminiService';
import { Message } from './types';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import { TrashIcon, SparkleIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize service once on mount (handled by singleton, but good to be explicit if needed)
  useEffect(() => {
    geminiService.startChat();
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleClearChat = useCallback(() => {
    if (window.confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      geminiService.clearChat();
    }
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    // 1. Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    // 2. Create placeholder for AI Message
    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMsg: Message = {
      id: aiMsgId,
      role: 'model',
      text: '', // Start empty
      isStreaming: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, initialAiMsg]);

    try {
      let accumulatedText = '';
      
      // 3. Stream response
      const stream = geminiService.sendMessageStream(text);
      
      for await (const chunk of stream) {
        accumulatedText += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === aiMsgId 
            ? { ...msg, text: accumulatedText } 
            : msg
        ));
      }

      // 4. Finalize message
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, isStreaming: false } 
          : msg
      ));

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { 
              ...msg, 
              isStreaming: false, 
              isError: true, 
              text: "Sorry, I encountered an error while processing your request. Please try again." 
            } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* Header */}
      <header className="flex-none z-10 bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 transition-all duration-300">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white shadow-lg">
              <SparkleIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold text-lg tracking-tight text-gray-900">Gemini Flux</h1>
              <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                2.5 Flash
              </span>
            </div>
          </div>
          
          <button 
            onClick={handleClearChat}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors duration-200"
            title="Clear Chat"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
          
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4 animate-fade-in">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center mb-6 text-indigo-500">
                <SparkleIcon className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Gemini Flux</h2>
              <p className="text-gray-500 max-w-md">
                Experience the speed of Google's Gemini 2.5 Flash model. Ask me anything to get started.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          
          {/* Invisible anchor for scrolling */}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none bg-gradient-to-t from-slate-50 via-slate-50 to-transparent pt-4">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>

    </div>
  );
};

export default App;
