import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { SchemesFinder } from './components/SchemesFinder';
import { EligibilityChecker } from './components/EligibilityChecker';
import { ChecklistGenerator } from './components/ChecklistGenerator';
import { ApplicationGuidance } from './components/ApplicationGuidance';
import { VoiceAssistant } from './components/VoiceAssistant';
import { OfficeLocator } from './components/OfficeLocator';
import { FraudScamAlert } from './components/FraudScamAlert';
import { PersonalizedDashboard } from './components/PersonalizedDashboard';
import { AiAdvisor } from './components/AiAdvisor';
import { ActiveTab, GovScheme } from './types';
import { Landmark, Shield, Sparkles, MapPin, Radio, Lock } from 'lucide-react';

export function MainContent() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('schemes');
  const [selectedSchemeForEligibility, setSelectedSchemeForEligibility] = useState<string | undefined>();
  const [selectedSchemeForGuidance, setSelectedSchemeForGuidance] = useState<GovScheme | null>(null);
  const [selectedSchemeForChecklist, setSelectedSchemeForChecklist] = useState<GovScheme | null>(null);

  const handleSelectSchemeForEligibility = (schemeName: string) => {
    setSelectedSchemeForEligibility(schemeName);
    setActiveTab('eligibility');
  };

  const handleSelectSchemeForGuidance = (scheme: GovScheme) => {
    setSelectedSchemeForGuidance(scheme);
    setActiveTab('guidance');
  };

  const handleSelectSchemeForChecklist = (scheme: GovScheme) => {
    setSelectedSchemeForChecklist(scheme);
    setActiveTab('checklist');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {activeTab === 'schemes' && (
          <SchemesFinder
            onSelectSchemeForEligibility={handleSelectSchemeForEligibility}
            onSelectSchemeForGuidance={handleSelectSchemeForGuidance}
            onSelectSchemeForChecklist={handleSelectSchemeForChecklist}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'eligibility' && (
          <EligibilityChecker
            initialSchemeName={selectedSchemeForEligibility}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'checklist' && (
          <ChecklistGenerator initialScheme={selectedSchemeForChecklist} />
        )}

        {activeTab === 'guidance' && (
          <ApplicationGuidance initialScheme={selectedSchemeForGuidance} />
        )}

        {activeTab === 'voice' && (
          <VoiceAssistant onNavigateTab={setActiveTab} />
        )}

        {activeTab === 'locator' && (
          <OfficeLocator />
        )}

        {activeTab === 'scam_alert' && (
          <FraudScamAlert />
        )}

        {activeTab === 'dashboard' && (
          <PersonalizedDashboard onNavigateTab={setActiveTab} />
        )}

        {activeTab === 'advisor' && (
          <AiAdvisor onNavigateTab={setActiveTab} />
        )}
      </main>

      {/* Official Citizen Portal Footer */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 text-xs py-6 px-4 sm:px-8 mt-auto shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200 shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-xs sm:text-sm">CivicAssist AI • नागरिक सेवा पोर्टल</p>
              <p className="text-[11px] text-slate-500">
                Empowering citizens with Schemes Discovery, Eligibility Checks, Step-by-Step Guidance, Voice AI 🎙️ & Scam Protection.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 text-blue-600" /> Hindi / Marathi / English
            </span>
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-600" /> .gov.in Verification
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Google Maps CSC Locator
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Gemini 3.7 Flash
            </span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-4 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400">
          CivicAssist AI is an independent citizen advisory utility. All scheme data and official application links point directly to verified government portals (.gov.in / .nic.in).
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
