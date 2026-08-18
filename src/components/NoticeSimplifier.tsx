import React, { useState } from 'react';
import { FileText, Sparkles, AlertTriangle, CheckCircle, RefreshCw, Copy, Check, Bookmark, BookOpen } from 'lucide-react';
import Markdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const SAMPLE_NOTICES = [
  {
    title: '✉️ SNAP Benefits Recertification Notice',
    text: 'NOTICE OF EXPIRATION OF CERTIFICATION PERIOD: Your Supplemental Nutrition Assistance Program (SNAP) benefits certification period will terminate on the last calendar day of the subsequent month. Failure to execute and tender Form SNAP-REC-04 wraz with verified proof of earned income, unearned income, shelter costs, and household composition within thirty (30) days of this notice date will result in immediate discontinuance of benefits without further administrative hearing.',
  },
  {
    title: '📄 County Property Tax Assessment',
    text: 'ASSESSMENT VALUATION NOTICE: Pursuant to State Tax Code Sec. 41.44, the Appraisal District has determined the market value of the appraised parcel. If you intend to protest the proposed taxable value, a written protest Form 50-132 must be filed with the Appraisal Review Board (ARB) no later than May 15 or 30 days after the date this notice was delivered. Failure to file timely waives your statutory right to administrative appeal.',
  },
  {
    title: '📑 IRS CP2000 Proposed Adjustment',
    text: 'DEPARTMENT OF THE TREASURY - INTERNAL REVENUE SERVICE: CP2000 Proposed Changes to Your Tax Return. Our records show income or payment information reported by third parties (Forms W-2, 1099, etc.) does not match the amounts reported on your Form 1040. We propose an increase of $1,420.00 in tax liability plus interest. You must complete Form 5564 (Response Form) within 30 days indicating whether you agree or disagree with each item.',
  },
];

export const NoticeSimplifier: React.FC = () => {
  const { currentUser, selectedLanguage } = useAuth();
  const [inputText, setInputText] = useState('');
  const [simplifiedOutput, setSimplifiedOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSimplify = async (textOverride?: string) => {
    const raw = textOverride || inputText;
    if (!raw.trim()) return;

    setIsLoading(true);
    setIsSaved(false);

    try {
      const response = await fetch('/api/gemini/simplify-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: raw,
          targetLanguage: selectedLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setSimplifiedOutput(data.simplifiedText || '');
    } catch (error: any) {
      console.error('Simplifier error:', error);
      alert(`Simplification failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!simplifiedOutput) return;
    navigator.clipboard.writeText(simplifiedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToTracker = async () => {
    if (!currentUser) {
      alert('Please sign in with Google to save this simplified notice to your Case Tracker.');
      return;
    }
    try {
      const newCase = {
        userId: currentUser.uid,
        title: 'Decoded Government Letter / Notice',
        agency: 'Official Notice Simplifier',
        category: 'Notice Translation',
        status: 'action_required',
        submissionDate: new Date().toISOString().split('T')[0],
        notes: simplifiedOutput?.slice(0, 1800) || '',
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, 'service_cases'), newCase);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Save notice error:', error);
      handleFirestoreError(error, OperationType.CREATE, 'service_cases');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Plain Language & Legal Notice Decoder</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Government Notice & Letter Simplifier
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Paste confusing letters from the IRS, DMV, courts, housing authority, or social services to get a clear summary, deadline breakdown, and exact steps to take.
        </p>
      </div>

      {/* Sample Buttons */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-slate-500">Try a sample notice:</span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SAMPLE_NOTICES.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(sample.text);
                handleSimplify(sample.text);
              }}
              className="text-xs bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-xl border border-slate-200 whitespace-nowrap transition shadow-xs cursor-pointer font-medium"
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Textarea */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Original Notice / Letter Text
            </h3>
            <span className="text-[11px] text-slate-400">Plain text or copied letter</span>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your official government notice, tax form letter, fine, or benefit notification here..."
            className="flex-1 w-full min-h-[300px] bg-slate-50 text-slate-900 text-xs sm:text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white leading-relaxed resize-none transition"
          />

          <button
            onClick={() => handleSimplify()}
            disabled={!inputText.trim() || isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-3 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Decode & Simplify in {selectedLanguage}</span>
          </button>
        </div>

        {/* Right: Plain-Language Output */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Plain-English Breakdown & Action Items
            </h3>

            {simplifiedOutput && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 transition cursor-pointer"
                  title="Copy breakdown"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleSaveToTracker}
                  className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition flex items-center gap-1 cursor-pointer font-medium"
                >
                  {isSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 text-[11px]">Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[11px]">Track</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 bg-slate-50/60 border border-slate-200/80 rounded-xl p-5 overflow-y-auto min-h-[300px]">
            {isLoading ? (
              <div className="py-20 text-center space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  Parsing legal language, identifying deadlines, and generating action steps...
                </p>
              </div>
            ) : simplifiedOutput ? (
              <div className="prose prose-slate max-w-none text-slate-800 text-xs sm:text-sm leading-relaxed space-y-3">
                <Markdown>{simplifiedOutput}</Markdown>
              </div>
            ) : (
              <div className="py-20 text-center space-y-2 text-slate-400">
                <FileText className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-xs sm:text-sm text-slate-500">
                  Paste a letter on the left and click Decode to generate an accessible summary.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
