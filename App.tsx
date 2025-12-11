import React, { useState, useRef, useEffect } from 'react';
import { AgentType, Message, AgentStatus } from './types';
import { routeMessage, generateAgentResponse } from './services/geminiService';
import AgentCard from './components/AgentCard';
import ChatMessage from './components/ChatMessage';
import { INITIAL_GREETING } from './constants';

// Initial state for agent cards
const AGENTS_LIST: AgentStatus[] = [
  {
    type: AgentType.PATIENT_MANAGER,
    isActive: false,
    description: "Pendaftaran, janji temu, dan info kesehatan umum.",
    icon: "🏥"
  },
  {
    type: AgentType.MEDICAL_ASSISTANT,
    isActive: false,
    description: "Dukungan diagnostik dan referensi klinis.",
    icon: "🩺"
  },
  {
    type: AgentType.DOCUMENT_CREATOR,
    isActive: false,
    description: "Pembuatan laporan dan surat administratif.",
    icon: "📝"
  },
  {
    type: AgentType.ADMIN_HANDLER,
    isActive: false,
    description: "Kebijakan RS, jam buka, dan inventaris.",
    icon: "💼"
  }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      role: 'model',
      content: INITIAL_GREETING,
      agent: AgentType.COORDINATOR,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAgent, setActiveAgent] = useState<AgentType | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isProcessing) return;

    const userMsgContent = inputValue.trim();
    setInputValue('');
    setIsProcessing(true);

    // 1. Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMsgContent,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      // 2. Routing Phase (Coordinator)
      setMessages(prev => [...prev, {
        id: `routing-${Date.now()}`,
        role: 'model',
        content: 'Menganalisis permintaan...',
        isRouting: true,
        timestamp: new Date()
      }]);

      const routingResult = await routeMessage(userMsgContent);
      setActiveAgent(routingResult.targetAgent);

      // Update routing message to show decision
      setMessages(prev => {
        const newMsgs = [...prev];
        const lastMsg = newMsgs[newMsgs.length - 1];
        if (lastMsg.isRouting) {
          lastMsg.content = `Dialihkan ke ${routingResult.targetAgent}: ${routingResult.reason}`;
        }
        return newMsgs;
      });

      // 3. Execution Phase (Selected Agent)
      // Prepare history for context (simplified for this demo, usually would filter/format more strictly)
      const history = messages
        .filter(m => !m.isRouting)
        .map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        }));

      const agentResponseText = await generateAgentResponse(
        routingResult.targetAgent,
        userMsgContent,
        history
      );

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: agentResponseText,
        agent: routingResult.targetAgent,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, agentMsg]);

    } catch (error) {
      console.error("Error in chat flow:", error);
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        role: 'model',
        content: "Maaf, terjadi kesalahan teknis dalam memproses permintaan Anda.",
        agent: AgentType.COORDINATOR,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3 shadow-sm z-10">
        <div className="bg-blue-600 p-2 rounded-lg text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Sistem Rumah Sakit Cerdas</h1>
          <p className="text-xs text-slate-500 font-medium">Perutean Agen Otomatis & Standar FHIR</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Panel: Active Agents (Desktop) */}
        <div className="hidden lg:flex w-80 flex-col border-r border-slate-200 bg-slate-50/50 p-6 overflow-y-auto">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Status Agen</h2>
          <div className="flex flex-col gap-4">
            {AGENTS_LIST.map((agent) => (
              <AgentCard 
                key={agent.type} 
                status={agent} 
                isActive={activeAgent === agent.type} 
              />
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
            <h3 className="text-blue-800 font-semibold text-sm mb-2">Keamanan & Privasi</h3>
            <p className="text-xs text-blue-600 leading-relaxed">
              Sistem ini mematuhi standar privasi ketat. Data sensitif (PHI/PII) tidak akan diproses melalui pencarian eksternal. Semua interaksi dipantau oleh Koordinator Pusat.
            </p>
          </div>
        </div>

        {/* Center: Chat Interface */}
        <div className="flex-1 flex flex-col bg-white relative">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide">
            <div className="max-w-3xl mx-auto">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-100 bg-white/80 backdrop-blur-sm z-10">
            <div className="max-w-3xl mx-auto">
              {/* Mobile Agent Status (Horizontal Scroll) */}
              <div className="lg:hidden flex gap-3 overflow-x-auto pb-4 mb-2 scrollbar-hide">
                {AGENTS_LIST.map((agent) => (
                   <div 
                    key={agent.type}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap
                      ${activeAgent === agent.type 
                        ? 'bg-blue-100 text-blue-700 border-blue-200' 
                        : 'bg-slate-50 text-slate-500 border-slate-200'}
                    `}
                   >
                     {agent.icon} {agent.type}
                   </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="relative flex items-end gap-2 bg-slate-100 p-2 rounded-2xl border border-transparent focus-within:border-blue-300 focus-within:bg-white focus-within:shadow-md transition-all duration-200">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ketik pesan Anda di sini (misal: 'Saya ingin buat janji temu')..."
                  className="w-full bg-transparent border-none focus:ring-0 text-slate-800 placeholder-slate-400 resize-none min-h-[44px] max-h-32 py-2.5 px-3 text-sm"
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isProcessing}
                  className={`
                    p-2.5 rounded-xl flex items-center justify-center transition-all duration-200 mb-0.5
                    ${!inputValue.trim() || isProcessing
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white shadow-lg hover:bg-blue-700 active:scale-95'}
                  `}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                  </svg>
                </button>
              </form>
              <div className="text-center mt-2">
                <p className="text-[10px] text-slate-400">
                  AI dapat membuat kesalahan. Mohon verifikasi informasi medis dan administratif.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}