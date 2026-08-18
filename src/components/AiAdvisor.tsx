import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, RefreshCw, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, MapPin, IndianRupee } from 'lucide-react';
import { ChatMessage, ActiveTab } from '../types';
import { useAuth } from '../context/AuthContext';

interface AiAdvisorProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({ onNavigateTab }) => {
  const { userProfile, selectedLanguage, setSelectedLanguage } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        selectedLanguage === 'Hindi'
          ? `नमस्ते! 🙏 मैं **CivicAssist AI - सरकारी सेवा सहायक** हूँ।\n\nआप मुझसे किसी भी सरकारी योजना (PM-KISAN, लाडकी बहिन, आयुष्मान भारत, छात्रवृत्ति), पात्रता, आवश्यक दस्तावेज़, राशन कार्ड, या आवेदन प्रक्रिया के बारे में पूछ सकते हैं।`
          : selectedLanguage === 'Marathi'
          ? `नमस्कार! 🙏 मी **CivicAssist AI - शासकीय सेवा सहाय्यक** आहे.\n\nतुम्ही मला कोणत्याही शासकीय योजना (पीएम-किसान, माझी लाडकी बहीण, आयुष्मान भारत, शिष्यवृत्ती), पात्रता, आवश्यक कागदपत्रे किंवा अर्ज प्रक्रियेबद्दल विचारू शकता.`
          : `Hello! 🙏 I am **CivicAssist AI - Citizen Services & Government Schemes Assistant**.\n\nAsk me anything about Central & State welfare schemes (PM-KISAN, Majhi Ladki Bahin, Ayushman Bharat, NSP Scholarships, Housing), eligibility criteria, required documents, or step-by-step application procedures.`,
      timestamp: new Date().toISOString(),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (customQuery?: string) => {
    const text = customQuery || input;
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          language: selectedLanguage,
          locationContext: `${userProfile?.state || 'Maharashtra'}, India`,
        }),
      });

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'I could not retrieve the details. Please try again.',
        timestamp: new Date().toISOString(),
      };
      setMessages([...newHistory, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  const PRESET_QUERIES = [
    {
      hi: 'पीएम किसान 6000 रुपये ई-केवाईसी कैसे करें?',
      mr: 'पीएम किसान ई-केवायसी कशी करावी?',
      en: 'How to complete PM-KISAN e-KYC and check installment status?',
    },
    {
      hi: 'माझी लाडकी बहिन योजना पात्रता और जरूरी दस्तावेज क्या हैं?',
      mr: 'मुख्यमंत्री माझी लाडकी बहीण योजनेची पात्रता व कागदपत्रे काय आहेत?',
      en: 'What are eligibility criteria for Majhi Ladki Bahin Yojana in Maharashtra?',
    },
    {
      hi: 'आयुष्मान भारत 5 लाख फ्री इलाज कार्ड कैसे बनवाएं?',
      mr: 'आयुष्मान भारत 5 लाखांचे मोफत आरोग्य कार्ड कसे मिळवावे?',
      en: 'How to get Ayushman Bharat 5 lakh cashless health card?',
    },
    {
      hi: 'राशन कार्ड में नए सदस्य का नाम कैसे जोड़ें?',
      mr: 'रेशन कार्ड मध्ये नवीन नाव कसे समाविष्ट करावे?',
      en: 'How to add a new family member to Ration Card?',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Government Assistant • सरकारी सेवा सहाय्यक 💬</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Ask Questions in Hindi, Marathi or English
          </h2>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold self-start sm:self-auto">
          {(['Hindi', 'Marathi', 'English'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setSelectedLanguage(l)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                selectedLanguage === l
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {l === 'Hindi' ? 'हिन्दी' : l === 'Marathi' ? 'मराठी' : 'English'}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs h-[500px] flex flex-col justify-between">
        <div className="overflow-y-auto space-y-4 pr-1">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                className={`flex gap-3 text-xs sm:text-sm ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[78%] p-4 rounded-2xl leading-relaxed space-y-2 ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-xs whitespace-pre-line'
                  }`}
                >
                  <p>{m.content}</p>

                  <span
                    className={`block text-[10px] ${
                      isUser ? 'text-blue-200 text-right' : 'text-slate-400'
                    }`}
                  >
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 shadow-xs mt-0.5 font-bold text-xs">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 text-xs justify-start">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl rounded-tl-xs flex items-center gap-2 text-slate-600">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span>Checking government records and formulating advice...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar & Preset Chips */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          {/* Quick preset chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">Try asking:</span>
            {PRESET_QUERIES.map((p, idx) => {
              const text =
                selectedLanguage === 'Hindi'
                  ? p.hi
                  : selectedLanguage === 'Marathi'
                  ? p.mr
                  : p.en;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(text)}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium px-2.5 py-1 rounded-lg border border-slate-200 whitespace-nowrap transition cursor-pointer shrink-0"
                >
                  {text}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                selectedLanguage === 'Hindi'
                  ? 'सरकारी योजना, पात्रता या आवश्यक दस्तावेज़ पूछें...'
                  : selectedLanguage === 'Marathi'
                  ? 'शासकीय योजना, पात्रता किंवा कागदपत्रांबद्दल विचारा...'
                  : 'Ask about any government scheme, eligibility, or documents...'
              }
              className="flex-1 bg-slate-50 text-slate-900 text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />

            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white p-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
