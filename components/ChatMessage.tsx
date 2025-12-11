import React from 'react';
import { Message, AgentType } from '../types';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isRouting = message.isRouting;

  if (isRouting) {
    return (
      <div className="flex justify-center my-4">
        <div className="bg-slate-100 text-slate-600 text-xs px-4 py-1.5 rounded-full flex items-center gap-2 shadow-sm border border-slate-200">
          <svg className="animate-spin h-3 w-3 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm
          ${isUser 
            ? 'bg-indigo-600 text-white' 
            : 'bg-white border border-slate-200 text-blue-600'}
        `}>
          {isUser ? 'U' : (message.agent === AgentType.PATIENT_MANAGER ? 'PM' : 'AI')}
        </div>

        {/* Bubble */}
        <div className={`
          relative px-5 py-3.5 rounded-2xl text-sm shadow-sm
          ${isUser 
            ? 'bg-indigo-600 text-white rounded-br-none' 
            : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none'}
        `}>
          {!isUser && message.agent && (
            <div className="text-[10px] uppercase tracking-wider font-bold text-blue-600 mb-1 opacity-80">
              {message.agent}
            </div>
          )}
          <div className="prose prose-sm max-w-none prose-p:leading-relaxed">
            <ReactMarkdown>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;