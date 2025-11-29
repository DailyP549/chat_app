import React from 'react';
import { Message } from '../types';
import { UserIcon, SparkleIcon } from './Icons';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'
        }`}>
          {isUser ? <UserIcon className="w-5 h-5" /> : <SparkleIcon className="w-5 h-5" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`
            px-5 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap
            ${isUser 
              ? 'bg-indigo-600 text-white rounded-br-none' 
              : isError
                ? 'bg-red-50 border border-red-200 text-red-800 rounded-bl-none'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }
          `}>
             {message.text}
          </div>
          
          {/* Metadata */}
          <div className="mt-1 flex items-center gap-2">
             <span className="text-xs text-gray-400">
               {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
             </span>
             {message.isStreaming && !isUser && (
                <span className="flex gap-1 items-center">
                   <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                   <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                   <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(MessageBubble);
