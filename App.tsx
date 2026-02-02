
import React, { useState, useEffect, useRef } from 'react';
import GeometryCanvas from './components/GeometryCanvas';
import ProofSteps from './components/ProofSteps';
import { GeometryState, Message } from './types';
import { getGeometryExplanation } from './services/geminiService';
import { Send, Sparkles, MessageSquare, BrainCircuit, ChevronDown, ChevronUp } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<GeometryState>({
    radius: 170,
    angleM: 35,
    angleSecant: -25,
    step: 'a'
  });

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Chào bạn! Tôi là trợ lý hình học AI. Bạn có thể kéo trực tiếp các điểm M, C, D trên hình để quan sát. Tôi sẵn sàng giải thích các định lý liên quan!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    const context = `
      Bài toán: Đường tròn (O;R) đường kính AB. M thuộc (O) (MA > MB).
      K là giao điểm tiếp tuyến tại A và đường vuông góc AM qua O.
      H là giao điểm AM và OK. KCD là cát tuyến.
      Câu A: Chứng minh ΔABM vuông.
      Câu B: Chứng minh MK là tiếp tuyến.
      Câu C: Chứng minh KC * KD = KH * KO.
      Hình ảnh đang được tương tác kéo thả.
    `;

    const explanation = await getGeometryExplanation(userMsg, context);
    setMessages(prev => [...prev, { role: 'assistant', content: explanation }]);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row p-4 md:p-6 lg:p-8 gap-6 lg:gap-8 overflow-hidden h-screen">
      {/* Left Column */}
      <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
        <header className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-black text-slate-800 tracking-tight italic">GeoCanvas Pro</h1>
              <p className="text-slate-500 text-xs lg:text-sm font-semibold uppercase tracking-wider">Hệ thức lượng & Tiếp tuyến</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8">
          <div className="w-full">
            <GeometryCanvas state={state} setState={setState} />
          </div>
          <div className="flex flex-col gap-6">
            <ProofSteps currentStep={state.step} setStep={(s) => setState(prev => ({...prev, step: s}))} />
            
            <div className="bg-indigo-900 text-indigo-100 p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                <Sparkles className="w-24 h-24" />
              </div>
              <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                Mẹo học tập
              </h4>
              <p className="text-xs leading-relaxed opacity-80">
                Khi kéo <strong>M</strong>, hãy chú ý cách điểm <strong>K</strong> trượt trên tiếp tuyến tại A. 
                Sự kiện này minh họa rõ nét tính chất của tam giác cân OAM và đường cao OK.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Side Panel */}
      <div className={`
        fixed bottom-0 right-0 left-0 md:relative md:w-80 lg:w-96 md:h-full bg-white md:rounded-[2.5rem] shadow-2xl md:shadow-xl md:border border-slate-200 flex flex-col transition-all duration-500 z-50
        ${isChatOpen ? 'h-[80vh] md:h-full' : 'h-16 md:h-full'}
      `}>
        <div 
          className="p-5 bg-slate-900 text-white rounded-t-[2.5rem] flex items-center justify-between cursor-pointer md:cursor-default shadow-lg"
          onClick={() => window.innerWidth < 768 && setIsChatOpen(!isChatOpen)}
        >
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_10px_#4ade80]" />
            <span className="font-black text-sm uppercase tracking-widest">Gia sư AI</span>
          </div>
          <div className="md:hidden">
            {isChatOpen ? <ChevronDown /> : <ChevronUp />}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-slate-50/30">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] p-4 rounded-3xl text-sm leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none shadow-xl shadow-indigo-100' 
                  : 'bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-sm font-medium'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-4 rounded-3xl animate-pulse border border-slate-100 flex gap-2 items-center">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '400ms' }} />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-5 border-t border-slate-100 bg-white rounded-b-[2.5rem]">
          <div className="relative flex items-center group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Đặt câu hỏi về hình học..."
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 pr-14 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all placeholder:text-slate-400 font-medium"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-30 transition-all shadow-lg active:scale-90"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .animate-in { animation: slideUp 0.5s cubic-bezier(0.23, 1, 0.32, 1); }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default App;
