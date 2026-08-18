import React, { useState } from 'react';
import { Landmark, Compass, ShieldCheck, FileText, MapPin, ShieldAlert, LayoutDashboard, Bot, Mic, Globe, LogIn, LogOut, ChevronDown, User, Sparkles, Menu, X } from 'lucide-react';
import { ActiveTab, AppLanguage } from '../types';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const { currentUser, userProfile, signIn, signOut, selectedLanguage, updateLanguage, savedSchemes } = useAuth();
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NAV_ITEMS: { id: ActiveTab; label: string; labelRegional?: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'schemes', label: 'Schemes Finder', labelRegional: 'योजना शोध', icon: Sparkles },
    { id: 'eligibility', label: 'Eligibility', labelRegional: 'पात्रता', icon: ShieldCheck },
    { id: 'checklist', label: 'Checklist', labelRegional: 'कागदपत्रे', icon: FileText },
    { id: 'guidance', label: 'Application Guidance', labelRegional: 'अर्ज प्रक्रिया', icon: Compass },
    { id: 'voice', label: 'Voice AI 🎙️', labelRegional: 'आवाज सहाय्यक', icon: Mic },
    { id: 'locator', label: 'Nearby Services', labelRegional: 'जवळची केंद्रे', icon: MapPin },
    { id: 'scam_alert', label: 'Scam Alert 🚨', labelRegional: 'सायबर अलर्ट', icon: ShieldAlert },
    { id: 'dashboard', label: 'Dashboard', labelRegional: 'डॅशबोर्ड', icon: LayoutDashboard },
    { id: 'advisor', label: 'AI Assistant', labelRegional: 'AI सहाय्यक', icon: Bot },
  ];

  const handleLanguageChange = async (lang: AppLanguage) => {
    await updateLanguage(lang);
    setIsLangMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo & Name */}
          <div
            onClick={() => onTabChange('schemes')}
            className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900">
                  CivicAssist <span className="text-blue-600">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Gov Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {selectedLanguage === 'Hindi'
                  ? 'नागरिक सेवा व योजना मंच'
                  : selectedLanguage === 'Marathi'
                  ? 'नागरी सेवा व शासकीय योजना'
                  : 'Citizen Access to Public Services'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>
                    {selectedLanguage === 'Marathi' && item.labelRegional
                      ? item.labelRegional
                      : selectedLanguage === 'Hindi' && item.labelRegional
                      ? item.labelRegional
                      : item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher & Auth */}
          <div className="flex items-center gap-2">
            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span>
                  {selectedLanguage === 'Hindi'
                    ? 'हिन्दी'
                    : selectedLanguage === 'Marathi'
                    ? 'मराठी'
                    : 'English'}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isLangMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50 animate-fadeIn text-xs font-medium">
                  {(['English', 'Hindi', 'Marathi'] as AppLanguage[]).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleLanguageChange(lang)}
                      className={`w-full text-left px-3 py-2 hover:bg-slate-50 transition cursor-pointer ${
                        selectedLanguage === lang ? 'text-blue-600 font-bold bg-blue-50/50' : 'text-slate-700'
                      }`}
                    >
                      {lang === 'Hindi' ? 'हिन्दी (Hindi)' : lang === 'Marathi' ? 'मराठी (Marathi)' : 'English'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth Button */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onTabChange('dashboard')}
                  className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 transition cursor-pointer"
                  title="My Dashboard"
                >
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {userProfile?.displayName?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:inline max-w-[90px] truncate">{userProfile?.displayName || 'Citizen'}</span>
                </button>
                <button
                  onClick={signOut}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={signIn}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Secondary Tab Bar on Large Screens (for medium width display) */}
        <div className="hidden lg:flex xl:hidden items-center gap-1 overflow-x-auto py-2 border-t border-slate-100 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="xl:hidden py-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
