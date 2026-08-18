import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, RefreshCw, Send, Radio, MessageSquare, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppLanguage, ActiveTab } from '../types';

interface VoiceAssistantProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onNavigateTab }) => {
  const { selectedLanguage, setSelectedLanguage } = useAuth();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [spokenTextQuery, setSpokenTextQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;

      const langMap: Record<AppLanguage, string> = {
        Hindi: 'hi-IN',
        Marathi: 'mr-IN',
        English: 'en-IN',
      };
      recognition.lang = langMap[selectedLanguage] || 'hi-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        setSpokenTextQuery(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedLanguage]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setAiResponse(null);
      try {
        const langMap: Record<AppLanguage, string> = {
          Hindi: 'hi-IN',
          Marathi: 'mr-IN',
          English: 'en-IN',
        };
        recognitionRef.current.lang = langMap[selectedLanguage] || 'hi-IN';
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Could not start recognition:', err);
      }
    }
  };

  const handleSendVoiceQuery = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    setAiResponse(null);
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }

    try {
      const res = await fetch('/api/gemini/voice-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spokenText: queryText,
          language: selectedLanguage,
        }),
      });

      const data = await res.json();
      if (data.textResponse) {
        setAiResponse(data.textResponse);
        // Play audio response automatically
        speakText(data.textResponse);
      }
    } catch (err) {
      console.error('Error processing voice query:', err);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    // Clean markdown symbols for natural speech
    const cleanSpeech = text
      .replace(/[#*`_~>-]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .slice(0, 450); // limit speech synthesis length for optimal citizen audio response

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    const langMap: Record<AppLanguage, string> = {
      Hindi: 'hi-IN',
      Marathi: 'mr-IN',
      English: 'en-IN',
    };
    utterance.lang = langMap[selectedLanguage] || 'hi-IN';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  };

  const QUICK_VOICE_PROMPTS = [
    {
      label: 'PM-KISAN e-KYC',
      queryHindi: 'पीएम किसान ई-केवाईसी कैसे करें और 6000 रुपये कब मिलेंगे?',
      queryMarathi: 'पीएम किसान ई-केवायसी कशी करावी आणि हप्ता कसा मिळतो?',
      queryEnglish: 'How to complete PM-KISAN e-KYC and check 6000 rupees installment status?',
    },
    {
      label: 'Ladki Bahin Yojana',
      queryHindi: 'माझी लाडकी बहिन योजना के लिए कौन पात्र है और 1500 रुपये कैसे मिलेंगे?',
      queryMarathi: 'मुख्यमंत्री माझी लाडकी बहीण योजनेची पात्रता काय आहे आणि 1500 रुपये कसे मिळतात?',
      queryEnglish: 'What are the eligibility criteria and documents for Majhi Ladki Bahin Yojana?',
    },
    {
      label: 'Ayushman 5 Lakh Card',
      queryHindi: 'आयुष्मान भारत 5 लाख का फ्री इलाज कार्ड कैसे बनता है?',
      queryMarathi: 'आयुष्मान भारत 5 लाखांचे मोफत उपचार कार्ड कसे काढायचे?',
      queryEnglish: 'How to get Ayushman Bharat 5 lakh free hospitalization health card?',
    },
    {
      label: 'Ration Card Member Add',
      queryHindi: 'राशन कार्ड में नया नाम कैसे जुड़वाएं?',
      queryMarathi: 'रेशन कार्ड मध्ये नवीन नाव कसे समाविष्ट करावे?',
      queryEnglish: 'How to add a new family member to Ration Card online or at Tehsil?',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
          <Radio className="w-3.5 h-3.5" />
          <span>Multilingual Voice Assistant • आवाज सहाय्यक 🎙️</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Ask by Voice • AI Speaks Back in Hindi, Marathi & English
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Click the microphone to speak your question naturally. AI will explain government procedures in clear voice audio and visual summaries.
        </p>
      </div>

      {/* Main Interactive Mic & Voice Studio */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs text-center space-y-6">
        {/* Language Toggle */}
        <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
          {(['Hindi', 'Marathi', 'English'] as AppLanguage[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                selectedLanguage === lang
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'Hindi' ? 'हिन्दी (Hindi)' : lang === 'Marathi' ? 'मराठी (Marathi)' : 'English'}
            </button>
          ))}
        </div>

        {/* Big Mic Button with Pulsing Waveform Ring */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative">
            {isListening && (
              <div className="absolute -inset-4 rounded-full bg-rose-500/20 animate-ping" />
            )}
            <button
              onClick={toggleListening}
              className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer ${
                isListening
                  ? 'bg-rose-600 text-white shadow-rose-200'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
              }`}
              title={isListening ? 'Stop Listening' : 'Click to Speak'}
            >
              {isListening ? (
                <Mic className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse" />
              ) : (
                <Mic className="w-8 h-8 sm:w-10 sm:h-10" />
              )}
            </button>
          </div>

          <p className="mt-4 text-xs sm:text-sm font-bold text-slate-800">
            {isListening
              ? 'Listening... Speak now / ऐकत आहे... बोला'
              : 'Tap Microphone to Speak / बोलण्यासाठी माईकवर क्लिक करा'}
          </p>

          {!speechSupported && (
            <p className="text-xs text-amber-600 mt-1">
              Note: Web Speech API is not active in this browser mode. You can also type or use quick voice prompts below!
            </p>
          )}
        </div>

        {/* Live Transcript / Speech Input Box */}
        <div className="max-w-xl mx-auto space-y-3">
          <div className="relative">
            <input
              type="text"
              value={spokenTextQuery}
              onChange={(e) => setSpokenTextQuery(e.target.value)}
              placeholder="Or type your voice question here..."
              className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-center"
              onKeyDown={(e) => e.key === 'Enter' && handleSendVoiceQuery(spokenTextQuery)}
            />
            <button
              onClick={() => handleSendVoiceQuery(spokenTextQuery)}
              disabled={loading || !spokenTextQuery.trim()}
              className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white p-2 rounded-lg transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Voice Prompts */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="text-[11px] font-semibold text-slate-500">Quick Voice Prompts:</span>
            {QUICK_VOICE_PROMPTS.map((item, idx) => {
              const qText =
                selectedLanguage === 'Hindi'
                  ? item.queryHindi
                  : selectedLanguage === 'Marathi'
                  ? item.queryMarathi
                  : item.queryEnglish;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSpokenTextQuery(qText);
                    handleSendVoiceQuery(qText);
                  }}
                  className="text-xs bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
                >
                  🎙️ {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Audio Output & Visual AI Answer */}
        {loading ? (
          <div className="p-8 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-700">AI is formulating voice response...</p>
          </div>
        ) : aiResponse ? (
          <div className="max-w-2xl mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-900">
                  CivicAssist AI Voice Answer ({selectedLanguage})
                </span>
              </div>

              {/* Audio Controls */}
              <div className="flex items-center gap-2">
                {isPlayingAudio ? (
                  <button
                    onClick={stopAudio}
                    className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold px-3 py-1.5 rounded-lg border border-rose-200 transition cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5 text-rose-600" />
                    <span>Stop Voice</span>
                  </button>
                ) : (
                  <button
                    onClick={() => speakText(aiResponse)}
                    className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-200 transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Play Voice / ऐका</span>
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-200">
              {aiResponse}
            </div>

            {/* Quick Action Navigation */}
            {onNavigateTab && (
              <div className="flex items-center justify-end gap-2 pt-2 text-xs">
                <button
                  onClick={() => onNavigateTab('schemes')}
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                >
                  <span>Explore Schemes</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigateTab('guidance')}
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer ml-3"
                >
                  <span>View Step-by-Step Days</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
