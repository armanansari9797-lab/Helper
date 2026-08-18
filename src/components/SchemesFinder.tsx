import React, { useState } from 'react';
import { Search, Filter, Sparkles, CheckCircle2, ExternalLink, Bookmark, ArrowRight, Clock, ShieldCheck, IndianRupee, MapPin, Briefcase, Calendar, ChevronRight, Home } from 'lucide-react';
import { POPULAR_SCHEMES, SCHEME_CATEGORIES, INDIAN_STATES, OCCUPATIONS, RASAYANI_LOCALITIES } from '../data/schemesData';
import { GovScheme, SchemeFilter, ActiveTab } from '../types';
import { useAuth } from '../context/AuthContext';

interface SchemesFinderProps {
  onSelectSchemeForEligibility?: (schemeName: string) => void;
  onSelectSchemeForGuidance?: (scheme: GovScheme) => void;
  onSelectSchemeForChecklist?: (scheme: GovScheme) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const SchemesFinder: React.FC<SchemesFinderProps> = ({
  onSelectSchemeForEligibility,
  onSelectSchemeForGuidance,
  onSelectSchemeForChecklist,
  onNavigateTab
}) => {
  const { userProfile, selectedLanguage, saveSchemeToProfile, savedSchemes } = useAuth();

  const [selectedLocality, setSelectedLocality] = useState<string>('All Rasayani Zones');
  const [filter, setFilter] = useState<SchemeFilter>({
    age: userProfile?.age || 28,
    state: userProfile?.state || 'Maharashtra',
    occupation: userProfile?.occupation || 'Farmer / Kisan',
    income: userProfile?.annualIncome || 180000,
    category: userProfile?.category || 'All',
    gender: 'All',
    disabilityStatus: false,
    searchQuery: '',
    selectedCategory: 'All',
  });

  const [aiRecommendations, setAiRecommendations] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [saveSuccessId, setSaveSuccessId] = useState<string | null>(null);

  // Filter schemes based on state, category, search, and target occupations
  const filteredSchemes = POPULAR_SCHEMES.filter((scheme) => {
    // Category match
    if (filter.selectedCategory && filter.selectedCategory !== 'All' && scheme.category !== filter.selectedCategory) {
      return false;
    }

    // Search query match
    if (filter.searchQuery && filter.searchQuery.trim() !== '') {
      const q = filter.searchQuery.toLowerCase();
      const matchName = scheme.name.toLowerCase().includes(q) || (scheme.nameRegional && scheme.nameRegional.toLowerCase().includes(q));
      const matchDesc = scheme.description.toLowerCase().includes(q) || scheme.benefitsSummary.toLowerCase().includes(q);
      const matchTag = scheme.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchTag) return false;
    }

    // State filter (if scheme is state-specific)
    if (filter.state && filter.state !== 'All India' && !scheme.targetStates?.includes('All India')) {
      if (!scheme.targetStates?.includes(filter.state)) {
        return false;
      }
    }

    return true;
  });

  const handleFetchAiRecommendations = async () => {
    setAiLoading(true);
    setAiRecommendations(null);
    try {
      const res = await fetch('/api/gemini/schemes-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: filter.age,
          state: filter.state,
          locality: selectedLocality,
          occupation: filter.occupation,
          income: filter.income,
          gender: filter.gender,
          category: filter.category,
          disabilityStatus: filter.disabilityStatus,
          searchQuery: filter.searchQuery,
          language: selectedLanguage,
        }),
      });
      const data = await res.json();
      if (data.recommendationsMarkdown) {
        setAiRecommendations(data.recommendationsMarkdown);
      }
    } catch (err) {
      console.error('Failed to get AI recommendations:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveScheme = async (scheme: GovScheme) => {
    await saveSchemeToProfile({
      id: scheme.id,
      name: scheme.name,
      category: scheme.category,
      benefitsSummary: scheme.benefitsSummary,
      officialPortalUrl: scheme.officialPortalUrl,
    });
    setSaveSuccessId(scheme.id);
    setTimeout(() => setSaveSuccessId(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Hero */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Rasayani Resident Schemes Portal • शासकीय योजना मंच</span>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Rasayani • Khalapur Taluka • Raigad District • PIN 410207
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Discover Maharashtra & Central Welfare Schemes for Rasayani Residents
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Filter by age, occupation, and income to find Majhi Ladki Bahin, MJPJAY, PM-KISAN, Sanjay Gandhi Niradhar, and housing subsidies with direct links to Mohopada & Khalapur service desks.
            </p>
          </div>

          <button
            onClick={handleFetchAiRecommendations}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer self-start md:self-auto shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${aiLoading ? 'animate-spin' : ''}`} />
            <span>{aiLoading ? 'Analyzing Profile...' : 'AI Profile Match'}</span>
          </button>
        </div>

        {/* Rasayani Locality Quick Selector */}
        <div className="pt-2 border-t border-slate-100 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-blue-600" />
            <span>Rasayani Locality / परिसर:</span>
          </label>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {RASAYANI_LOCALITIES.map((loc) => (
              <button
                key={loc}
                onClick={() => setSelectedLocality(loc)}
                className={`px-3 py-1 rounded-lg whitespace-nowrap font-medium transition cursor-pointer ${
                  selectedLocality === loc
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar & Quick Category Chips */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={filter.searchQuery || ''}
                onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
                placeholder="Search Ladki Bahin, PM-KISAN, MJPJAY, Sanjay Gandhi Niradhar, Scholarship..."
                className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>

            <button
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 transition cursor-pointer w-full sm:w-auto justify-center"
            >
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span>{isFilterExpanded ? 'Hide Criteria' : 'Personalize Filter'}</span>
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {SCHEME_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter({ ...filter, selectedCategory: cat })}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition cursor-pointer ${
                  filter.selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Citizen Profile Filters */}
        {isFilterExpanded && (
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>State & District / राज्य व जिल्हा</span>
              </label>
              <select
                value={filter.state}
                onChange={(e) => setFilter({ ...filter, state: e.target.value })}
                className="w-full bg-slate-50 text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>Occupation / व्यवसाय</span>
              </label>
              <select
                value={filter.occupation}
                onChange={(e) => setFilter({ ...filter, occupation: e.target.value })}
                className="w-full bg-slate-50 text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              >
                {OCCUPATIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Age / वय ({filter.age} yrs)</span>
              </label>
              <input
                type="range"
                min={1}
                max={90}
                value={filter.age || 28}
                onChange={(e) => setFilter({ ...filter, age: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-blue-600" />
                <span>Annual Income / वार्षिक उत्पन्न (₹{filter.income?.toLocaleString('en-IN')})</span>
              </label>
              <input
                type="range"
                min={0}
                max={1000000}
                step={25000}
                value={filter.income || 150000}
                onChange={(e) => setFilter({ ...filter, income: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* AI Personalized Recommendations Section (if generated) */}
      {aiRecommendations && (
        <div className="bg-blue-50/50 border border-blue-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Gemini AI Tailored Scheme Analysis ({selectedLanguage})
              </h3>
            </div>
            <button
              onClick={() => setAiRecommendations(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Dismiss
            </button>
          </div>
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-blue-100">
            {aiRecommendations}
          </div>
        </div>
      )}

      {/* Schemes Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Showing {filteredSchemes.length} verified government welfare programs</span>
          <span>Sponsor: Central & State Governments</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSchemes.map((scheme) => {
            const isSaved = savedSchemes.some((s) => s.schemeId === scheme.id);
            return (
              <div
                key={scheme.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs hover:border-slate-300 transition flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                          {scheme.category}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500">
                          • {scheme.sponsor}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">{scheme.name}</h3>
                      {scheme.nameRegional && (
                        <p className="text-xs font-medium text-blue-700">{scheme.nameRegional}</p>
                      )}
                    </div>

                    <button
                      onClick={() => handleSaveScheme(scheme)}
                      className={`p-2 rounded-xl border transition cursor-pointer shrink-0 ${
                        isSaved
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                      title={isSaved ? 'Saved to Dashboard' : 'Save Scheme'}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {saveSuccessId === scheme.id && (
                    <div className="text-[11px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1.5 animate-fadeIn">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Saved to your Personalized Dashboard!</span>
                    </div>
                  )}

                  {/* Benefit Amount Pill */}
                  {scheme.benefitAmount && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-xs">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Benefit: {scheme.benefitAmount}</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {scheme.description}
                  </p>

                  {/* Key Highlights */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="line-clamp-1"><strong>Eligibility:</strong> {scheme.eligibilitySummary}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span><strong>Est. Timeline:</strong> ~{scheme.processingDays} Days processing</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={scheme.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold transition"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    {onSelectSchemeForEligibility && (
                      <button
                        onClick={() => onSelectSchemeForEligibility(scheme.name)}
                        className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        Check Eligibility
                      </button>
                    )}

                    {onSelectSchemeForGuidance && (
                      <button
                        onClick={() => onSelectSchemeForGuidance(scheme)}
                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1"
                      >
                        <span>Apply Guide</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
