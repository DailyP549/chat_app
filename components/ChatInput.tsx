import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, StopIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-6 pt-2">
      <div className="relative flex items-end gap-2 bg-white p-2 rounded-3xl shadow-lg border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-100 transition-shadow duration-300">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          className="w-full bg-transparent border-0 focus:ring-0 text-gray-800 placeholder-gray-400 resize-none py-3 px-4 max-h-[150px] overflow-y-auto"
          rows={1}
          disabled={isLoading}
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          className={`
            mb-1 p-3 rounded-full flex-shrink-0 transition-all duration-200
            ${!input.trim() || isLoading 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg active:scale-95'
            }
          `}
        >
           {isLoading ? (
             <span className="block w-5 h-5 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
           ) : (
             <SendIcon className="w-5 h-5" />
           )}
        </button>
      </div>
      <div className="text-center mt-2">
        <p className="text-xs text-gray-400">
          Powered by Gemini 2.5 Flash. AI can make mistakes.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
