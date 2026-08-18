import React, { useState, useEffect } from 'react';
import { FileCheck, CheckSquare, Square, Download, Printer, Bookmark, Sparkles, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { POPULAR_SCHEMES } from '../data/schemesData';
import { GovScheme, ChecklistItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

interface ChecklistGeneratorProps {
  initialScheme?: GovScheme | null;
}

export const ChecklistGenerator: React.FC<ChecklistGeneratorProps> = ({ initialScheme }) => {
  const { currentUser, selectedLanguage } = useAuth();

  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    initialScheme ? initialScheme.id : POPULAR_SCHEMES[0].id
  );

  const currentScheme = POPULAR_SCHEMES.find((s) => s.id === selectedSchemeId) || POPULAR_SCHEMES[0];

  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [customPromptText, setCustomPromptText] = useState('');
  const [aiCustomChecklist, setAiCustomChecklist] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Initialize checklist items based on selected scheme
  useEffect(() => {
    if (currentScheme) {
      setItems(
        currentScheme.requiredDocuments.map((doc, idx) => ({
          id: `doc-${idx}`,
          text: doc,
          completed: false,
          required: true,
        }))
      );
      setAiCustomChecklist(null);
    }
  }, [selectedSchemeId]);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const completedCount = items.filter((i) => i.completed).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const handleGenerateAiChecklist = async () => {
    if (!customPromptText.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType: customPromptText,
          state: 'Maharashtra / All India',
          details: 'Citizen personalized application checklist',
          language: selectedLanguage,
        }),
      });
      const data = await res.json();
      if (data.checklistMarkdown) {
        setAiCustomChecklist(data.checklistMarkdown);
      }
    } catch (err) {
      console.error('Error generating AI checklist:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveToDashboard = async () => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'custom_checklists'), {
        userId: currentUser.uid,
        title: `${currentScheme.name} Document Checklist`,
        category: currentScheme.category,
        items: items,
        completed: completedCount === items.length,
        processingTime: `${currentScheme.processingDays} Days`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save checklist:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
          <FileCheck className="w-3.5 h-3.5" />
          <span>Document Checklist Engine • कागदपत्रे सूची</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Mandatory Document Checklist for Government Schemes
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Select any government scheme or enter custom requirements. Check off documents as you prepare them before visiting the service desk.
        </p>
      </div>

      {/* Scheme Selector & Progress Tracker */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="w-full sm:max-w-md space-y-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Scheme / योजना निवडा
            </label>
            <select
              value={selectedSchemeId}
              onChange={(e) => setSelectedSchemeId(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            >
              {POPULAR_SCHEMES.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 transition cursor-pointer"
              title="Print Checklist"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print</span>
            </button>

            <button
              onClick={handleSaveToDashboard}
              disabled={!currentUser}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{savedSuccess ? 'Saved to Dashboard!' : 'Save Checklist'}</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Document Readiness: {completedCount} of {items.length} Documents Ready
            </span>
            <span className="font-bold text-blue-600">{progressPercent}% Ready</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {progressPercent === 100 && (
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All essential documents are marked ready! You can now proceed to submit the application.</span>
            </p>
          )}
        </div>

        {/* Interactive Items List */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Required Documents for {currentScheme.name}
          </h3>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`p-3.5 flex items-start gap-3 transition cursor-pointer hover:bg-white ${
                  item.completed ? 'bg-emerald-50/40 text-slate-800' : 'text-slate-800'
                }`}
              >
                <div className="mt-0.5 shrink-0 text-blue-600">
                  {item.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <div className="space-y-0.5 flex-1">
                  <p
                    className={`text-xs sm:text-sm font-medium ${
                      item.completed ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {item.text}
                  </p>
                  <span className="text-[10px] font-semibold text-rose-600 uppercase">
                    Mandatory • मूळ प्रत व झेरॉक्स
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Tips & Precautions */}
        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 text-xs space-y-1.5 text-amber-900">
          <div className="flex items-center gap-1.5 font-bold text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Pro Tips to Avoid Application Rejection:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-amber-900 pl-1">
            <li>Ensure the name spelling on Aadhaar matches your bank passbook and 7/12 land extract exactly.</li>
            <li>Bank account must have active <strong>NPCI Aadhaar Seeding</strong> for Direct Benefit Transfer (DBT).</li>
            <li>Income certificate must be issued by an authorized Sub-Divisional Magistrate (SDM) or Tehsildar within current financial year.</li>
          </ul>
        </div>
      </div>

      {/* Custom AI Document Generator for Other Services */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Checklist for Any Other Government Service</span>
          </h3>
          <p className="text-xs text-slate-500">
            Need requirements for Domicile Certificate, Caste Validity, Driving License, or Non-Creamy Layer? Type below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customPromptText}
            onChange={(e) => setCustomPromptText(e.target.value)}
            placeholder="e.g. Maharashtra Domicile Certificate, Driving License Renewal, Senior Citizen Card..."
            className="flex-1 bg-slate-50 text-slate-900 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleGenerateAiChecklist}
            disabled={aiLoading || !customPromptText.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
            <span>{aiLoading ? 'Generating...' : 'Get Checklist'}</span>
          </button>
        </div>

        {aiCustomChecklist && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {aiCustomChecklist}
          </div>
        )}
      </div>
    </div>
  );
};
