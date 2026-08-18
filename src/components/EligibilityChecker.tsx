import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Sparkles, ArrowRight, FileText, Landmark, RefreshCw, ExternalLink, IndianRupee } from 'lucide-react';
import { POPULAR_SCHEMES, INDIAN_STATES, OCCUPATIONS } from '../data/schemesData';
import { EligibilityResult, ActiveTab } from '../types';
import { useAuth } from '../context/AuthContext';

interface EligibilityCheckerProps {
  initialSchemeName?: string;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const EligibilityChecker: React.FC<EligibilityCheckerProps> = ({
  initialSchemeName,
  onNavigateTab
}) => {
  const { userProfile, selectedLanguage } = useAuth();

  const [selectedScheme, setSelectedScheme] = useState<string>(
    initialSchemeName || 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)'
  );

  const [formData, setFormData] = useState({
    age: userProfile?.age || 32,
    state: userProfile?.state || 'Maharashtra',
    occupation: userProfile?.occupation || 'Farmer / Kisan',
    income: userProfile?.annualIncome || 180000,
    category: userProfile?.category || 'OBC',
    gender: 'Male',
    landholding: 'Cultivable agricultural land (< 2 Hectares)',
    hasRationCard: true,
    rationCardType: 'Orange (APL/BPL Subsidy)',
    isTaxPayer: false,
    hasGovEmployee: false,
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);

  const handleCheckEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/gemini/eligibility-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemeName: selectedScheme,
          userDetails: formData,
          language: selectedLanguage,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Eligibility check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Eligible':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Eligible / पात्र (High Match)</span>
          </div>
        );
      case 'Possibly Eligible':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-300 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Possibly Eligible / संभाव्य पात्र (Conditional)</span>
          </div>
        );
      case 'Not Eligible':
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-300 font-bold text-sm">
            <XCircle className="w-4 h-4 text-rose-600" />
            <span>Not Eligible / अपात्र (Criteria Excluded)</span>
          </div>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Statutory Eligibility Engine • पात्रता पडताळणी</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Check Your Scheme Eligibility (Eligible / Possibly Eligible / Not Eligible)
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Enter citizen socio-economic details to check statutory qualification, exclusions (taxpayers, government employees), and income thresholds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-blue-600" />
            <span>Citizen Details Questionnaire</span>
          </h3>

          <form onSubmit={handleCheckEligibility} className="space-y-4 text-xs">
            {/* Scheme Selector */}
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Select Target Welfare Scheme *</label>
              <select
                value={selectedScheme}
                onChange={(e) => setSelectedScheme(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              >
                {POPULAR_SCHEMES.map((sch) => (
                  <option key={sch.id} value={sch.name}>
                    {sch.name} ({sch.sponsor})
                  </option>
                ))}
              </select>
            </div>

            {/* Age & State */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Age (Years) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 18 })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">State / UT *</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Occupation & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Occupation *</label>
                <select
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {OCCUPATIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Gender *</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Transgender">Transgender</option>
                </select>
              </div>
            </div>

            {/* Annual Income & Category */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Annual Household Income (₹) *</label>
                <input
                  type="number"
                  required
                  step={10000}
                  value={formData.income}
                  onChange={(e) => setFormData({ ...formData, income: parseInt(e.target.value) || 0 })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Social Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="General">General (Open)</option>
                  <option value="OBC">OBC (Other Backward Class)</option>
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                  <option value="EWS">EWS (Economically Weaker Section)</option>
                </select>
              </div>
            </div>

            {/* Land & Ration Card */}
            <div>
              <label className="block text-slate-700 font-medium mb-1">Land Ownership / Asset Status</label>
              <select
                value={formData.landholding}
                onChange={(e) => setFormData({ ...formData, landholding: e.target.value })}
                className="w-full bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="Cultivable agricultural land (< 2 Hectares)">Cultivable small agricultural land (&lt; 2 Hectares)</option>
                <option value="Large landholder (> 2 Hectares)">Large landholder (&gt; 2 Hectares)</option>
                <option value="Landless / Urban Tenant">Landless / Urban Tenant</option>
                <option value="Owns Pucca House">Owns a Pucca House</option>
                <option value="Kutcha house / homeless">Kutcha house / homeless</option>
              </select>
            </div>

            {/* Statutory Exclusions (Checkboxes) */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <p className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider">
                Exclusion Criteria Checks
              </p>

              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isTaxPayer}
                  onChange={(e) => setFormData({ ...formData, isTaxPayer: e.target.checked })}
                  className="rounded text-blue-600 accent-blue-600"
                />
                <span>Any family member is an Income Tax payer (Last Assessment Year)</span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.hasGovEmployee}
                  onChange={(e) => setFormData({ ...formData, hasGovEmployee: e.target.checked })}
                  className="rounded text-blue-600 accent-blue-600"
                />
                <span>Any family member is a regular/retired Government Employee</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Evaluating Statutory Rules...' : 'Run Eligibility Check'}</span>
            </button>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-6 space-y-4">
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <h4 className="text-sm font-bold text-slate-900">Evaluating Statutory Schemes Rules</h4>
              <p className="text-xs text-slate-500">
                Checking income ceiling, exclusion parameters, and government gazette guidelines...
              </p>
            </div>
          ) : result ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs animate-fadeIn">
              {/* Verdict Header */}
              <div className="space-y-2 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {getStatusBadge(result.status)}
                  {result.confidenceScore && (
                    <span className="text-xs font-semibold text-slate-500">
                      Confidence: {result.confidenceScore}%
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900">{result.schemeName || selectedScheme}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {result.headlineReason}
                </p>
              </div>

              {/* Benefits Entitlement */}
              {result.estimatedBenefits && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                    Expected Benefit Entitlement
                  </span>
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <IndianRupee className="w-4 h-4 text-emerald-700" />
                    <span>{result.estimatedBenefits}</span>
                  </div>
                </div>
              )}

              {/* Criteria Breakdown */}
              {result.detailedBreakdown && result.detailedBreakdown.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Criteria Checklist Breakdown
                  </h4>
                  <div className="space-y-1.5">
                    {result.detailedBreakdown.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-xs p-2.5 rounded-xl border bg-slate-50 border-slate-200"
                      >
                        {item.satisfied === true ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : item.satisfied === false ? (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{item.criteria}</p>
                          <p className="text-slate-600 text-[11px]">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Steps Action Buttons */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                {onNavigateTab && (
                  <button
                    onClick={() => onNavigateTab('checklist')}
                    className="inline-flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Required Documents</span>
                  </button>
                )}

                {onNavigateTab && (
                  <button
                    onClick={() => onNavigateTab('guidance')}
                    className="inline-flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <span>Step-by-Step Guidance</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
              <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-800">No Assessment Run Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Fill in the citizen questionnaire on the left and click "Run Eligibility Check" to test qualification status.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
