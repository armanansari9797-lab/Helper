import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Search, CheckCircle2, XCircle, ExternalLink, Phone, Sparkles, RefreshCw, Lock, Link as LinkIcon, Info } from 'lucide-react';
import { ScamAnalysisResult } from '../types';
import { useAuth } from '../context/AuthContext';

export const FraudScamAlert: React.FC = () => {
  const { selectedLanguage } = useAuth();

  const [inputContent, setInputContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScamAnalysisResult | null>(null);

  // Quick Scam test templates
  const SAMPLE_SCAMS = [
    {
      title: 'PM-KISAN ₹6000 Phishing SMS',
      text: 'Dear Farmer, your PM-KISAN 19th installment of Rs.6000 is on HOLD due to pending eKYC. Click http://pm-kisan-claim.xyz/verify now or account will be blocked!',
    },
    {
      title: 'Electricity Disconnection WhatsApp',
      text: 'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because previous month bill was not updated. Please immediately contact officer on 98234XXXXX or download apk http://bit.ly/mahapower-update',
    },
    {
      title: 'Majhi Ladki Bahin Fake ₹3000 SMS',
      text: 'Congratulations! Your Ladki Bahin bonus grant of Rs.3000 is approved. Click http://ladkibahin-gov.online/claim to enter UPI PIN and receive instant money.',
    },
    {
      title: 'Legitimate Official Gov Link',
      text: 'Register for Central Schemes at https://pmkisan.gov.in or https://beneficiary.nha.gov.in using Aadhaar OTP on official portal.',
    },
  ];

  const handleAnalyze = async (textToTest?: string) => {
    const queryText = textToTest !== undefined ? textToTest : inputContent;
    if (!queryText.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/gemini/scam-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentToAnalyze: queryText,
          language: selectedLanguage,
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Error analyzing scam message:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High':
        return {
          bg: 'bg-rose-50',
          text: 'text-rose-800',
          border: 'border-rose-300',
          badge: 'bg-rose-600 text-white',
          icon: ShieldAlert,
        };
      case 'Medium':
        return {
          bg: 'bg-amber-50',
          text: 'text-amber-800',
          border: 'border-amber-300',
          badge: 'bg-amber-500 text-white',
          icon: AlertTriangle,
        };
      case 'Safe':
      default:
        return {
          bg: 'bg-emerald-50',
          text: 'text-emerald-800',
          border: 'border-emerald-300',
          badge: 'bg-emerald-600 text-white',
          icon: ShieldCheck,
        };
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Fraud & Scam Shield • फसवणूक व सायबर अलर्ट 🚨</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Verify Suspicious Government Messages, SMS & Links
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Paste any SMS, WhatsApp forward, APK link, or website to verify legitimacy against official government domains (.gov.in / .nic.in).
        </p>
      </div>

      {/* Input Box & Preset Scam Test Chips */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Paste Suspicious Message, SMS, or Link to Inspect
          </label>
          <textarea
            rows={4}
            value={inputContent}
            onChange={(e) => setInputContent(e.target.value)}
            placeholder="Paste text here, e.g. 'Your PM-Kisan scheme is blocked, click link to update...'"
            className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-mono resize-y"
          />
        </div>

        {/* Quick Test Samples */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-500">Try Sample Scenarios:</span>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_SCAMS.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputContent(sample.text);
                  handleAnalyze(sample.text);
                }}
                className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Official Indian portals strictly end with <strong>.gov.in</strong> or <strong>.nic.in</strong></span>
          </div>

          <button
            onClick={() => handleAnalyze()}
            disabled={loading || !inputContent.trim()}
            className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing Threats...' : 'Check For Scam'}</span>
          </button>
        </div>
      </div>

      {/* Analysis Results View */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
          <RefreshCw className="w-8 h-8 text-rose-600 animate-spin mx-auto" />
          <h4 className="text-sm font-bold text-slate-900">Scanning for Cyber Fraud Patterns</h4>
          <p className="text-xs text-slate-500">
            Evaluating domain registration, urgency triggers, and phishing APK payloads...
          </p>
        </div>
      ) : result ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs animate-fadeIn">
          {/* Risk Level Header */}
          {(() => {
            const riskConfig = getRiskColor(result.riskLevel);
            const Icon = riskConfig.icon;

            return (
              <div className={`p-4 rounded-xl border ${riskConfig.bg} ${riskConfig.border} space-y-2`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-lg font-bold text-xs ${riskConfig.badge}`}>
                      {result.riskLevel} Risk ({result.riskScore}% Threat Score)
                    </span>
                    <Icon className={`w-5 h-5 ${riskConfig.text}`} />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Security Verdict</span>
                </div>
                <h3 className={`text-base font-bold ${riskConfig.text}`}>{result.verdict}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{result.explanation}</p>
              </div>
            );
          })()}

          {/* Official Domain Verification Status */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-blue-600" />
              <span>Official Government Source Verification</span>
            </h4>

            {result.officialDomainVerification?.isOfficialGovDomain ? (
              <div className="flex items-center gap-2 text-emerald-700 font-semibold bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Verified Domain: Uses authentic government domain ending with .gov.in / .nic.in</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-rose-700 font-semibold bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    Fake / Unofficial Domain: {result.officialDomainVerification?.domainExtracted || 'Third-party link'} is NOT an official government website!
                  </span>
                </div>
                {result.officialDomainVerification?.legitimateDomainRecommendation && (
                  <p className="text-slate-600">
                    Safe Official Alternative:{' '}
                    <a
                      href={result.officialDomainVerification.legitimateDomainRecommendation}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-blue-600 hover:underline"
                    >
                      {result.officialDomainVerification.legitimateDomainRecommendation}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Red Flags & Recommended Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {result.redFlagsDetected && result.redFlagsDetected.length > 0 && (
              <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-4 space-y-2">
                <h4 className="font-bold text-rose-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Red Flags Identified</span>
                </h4>
                <ul className="space-y-1 text-rose-800">
                  {result.redFlagsDetected.map((flag, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-rose-500">•</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.recommendedActions && result.recommendedActions.length > 0 && (
              <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 space-y-2">
                <h4 className="font-bold text-blue-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Recommended Citizen Actions</span>
                </h4>
                <ul className="space-y-1 text-blue-800">
                  {result.recommendedActions.map((act, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-blue-500">✓</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* National Cyber Crime Helpline Advice */}
          <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-rose-400">National Cyber Crime Reporting Portal (MHA)</span>
              <p className="text-slate-300">
                If you have lost money or entered banking credentials, call Toll-Free Helpline <strong>1930</strong> immediately.
              </p>
            </div>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-white text-slate-900 font-bold px-3.5 py-2 rounded-lg shadow-xs transition hover:bg-slate-100 shrink-0"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
};
