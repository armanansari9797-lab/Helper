import React, { useState } from 'react';
import { Compass, Clock, CheckCircle, ExternalLink, Sparkles, MapPin, Phone, AlertCircle, ChevronRight, Layers } from 'lucide-react';
import { POPULAR_SCHEMES } from '../data/schemesData';
import { GovScheme } from '../types';
import { useAuth } from '../context/AuthContext';

interface ApplicationGuidanceProps {
  initialScheme?: GovScheme | null;
}

export const ApplicationGuidance: React.FC<ApplicationGuidanceProps> = ({ initialScheme }) => {
  const { selectedLanguage } = useAuth();

  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    initialScheme ? initialScheme.id : POPULAR_SCHEMES[0].id
  );

  const [customSchemeName, setCustomSchemeName] = useState('');
  const [aiGuidanceMarkdown, setAiGuidanceMarkdown] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const currentScheme = POPULAR_SCHEMES.find((s) => s.id === selectedSchemeId) || POPULAR_SCHEMES[0];

  const handleGenerateCustomGuidance = async () => {
    if (!customSchemeName.trim()) return;
    setLoadingAi(true);
    setAiGuidanceMarkdown(null);
    try {
      const res = await fetch('/api/gemini/application-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemeName: customSchemeName,
          state: 'Maharashtra / All India',
          mode: 'Online & Offline (CSC)',
          language: selectedLanguage,
        }),
      });
      const data = await res.json();
      if (data.guidanceMarkdown) {
        setAiGuidanceMarkdown(data.guidanceMarkdown);
      }
    } catch (err) {
      console.error('Failed to get guidance:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  const totalDays = currentScheme.steps.reduce((acc, s) => acc + s.expectedDays, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
          <Compass className="w-3.5 h-3.5" />
          <span>Step-by-Step Guidance Engine • अर्ज प्रक्रिया व दिवस</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Application Process: Registration → Form → Documents → Verification → Submission
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Detailed phase-by-phase chronological guidance showing expected turnaround time in days, required departmental signoffs, and portal links.
        </p>
      </div>

      {/* Scheme Selector Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="w-full sm:max-w-md space-y-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Scheme to View Guidance
            </label>
            <select
              value={selectedSchemeId}
              onChange={(e) => {
                setSelectedSchemeId(e.target.value);
                setAiGuidanceMarkdown(null);
              }}
              className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            >
              {POPULAR_SCHEMES.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sponsoring & Total Days Badge */}
          <div className="flex items-center gap-2">
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2 text-right">
              <span className="block text-[10px] uppercase font-bold text-blue-700">Total Processing</span>
              <span className="text-sm font-extrabold text-blue-900 flex items-center gap-1 justify-end">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>~{totalDays || currentScheme.processingDays} Days</span>
              </span>
            </div>

            <a
              href={currentScheme.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
            >
              <span>Apply on Official Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Chronological Step Flow Timeline */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Phased Action Flow</span>
          </h3>

          <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
            {currentScheme.steps.map((step, idx) => {
              const phaseLabels = [
                '1. Registration & OTP e-KYC',
                '2. Form Filling & Data Entry',
                '3. Document Upload',
                '4. Departmental / Field Verification',
                '5. Approval & DBT Credit',
              ];
              const phaseLabel = phaseLabels[idx] || `Step ${step.stepNumber}`;

              return (
                <div key={idx} className="relative group">
                  {/* Step Pin */}
                  <div className="absolute -left-6 sm:-left-8 top-1 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-xs">
                    {step.stepNumber}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2 hover:bg-white hover:border-slate-300 transition shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                        {phaseLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md self-start sm:self-auto">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>Expected: ~{step.expectedDays} Day{step.expectedDays > 1 ? 's' : ''}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Offline Center Alternative Advice */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs text-slate-700">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Need In-Person / Offline Assistance?</span>
          </div>
          <p>
            Citizens can also visit the nearest <strong>Common Service Centre (CSC)</strong>, <strong>Aaple Sarkar Seva Kendra</strong>, or <strong>Tehsil / Taluka Office</strong>.
            Authorised CSC operators will complete the biometric Aadhaar authentication and upload documents on your behalf for a nominal government-capped service fee of ₹30-50.
          </p>
        </div>
      </div>

      {/* Guidance for Custom Scheme / AI Dynamic Guidance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Step-by-Step Guidance for Any Other Government Scheme</span>
          </h3>
          <p className="text-xs text-slate-500">
            Search for PM Surya Ghar, Caste Certificate, Ration Card addition, or EWS certificate guidance.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customSchemeName}
            onChange={(e) => setCustomSchemeName(e.target.value)}
            placeholder="e.g. PM Surya Ghar Muft Bijli Yojana, Income Certificate Process..."
            className="flex-1 bg-slate-50 text-slate-900 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleGenerateCustomGuidance}
            disabled={loadingAi || !customSchemeName.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className={`w-3.5 h-3.5 ${loadingAi ? 'animate-spin' : ''}`} />
            <span>{loadingAi ? 'Generating...' : 'Get Guidance'}</span>
          </button>
        </div>

        {aiGuidanceMarkdown && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {aiGuidanceMarkdown}
          </div>
        )}
      </div>
    </div>
  );
};
