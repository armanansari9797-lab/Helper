import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Bookmark, FileText, Bell, CheckCircle2, AlertTriangle, Clock, ExternalLink, Trash2, Plus, ArrowRight, User, Shield, MapPin, IndianRupee, Sparkles, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ServiceCase, CaseStatus, ActiveTab, CustomChecklist } from '../types';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { POPULAR_SCHEMES, INDIAN_STATES, OCCUPATIONS } from '../data/schemesData';

interface PersonalizedDashboardProps {
  onNavigateTab: (tab: ActiveTab) => void;
}

export const PersonalizedDashboard: React.FC<PersonalizedDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    userProfile,
    savedSchemes,
    removeSavedScheme,
    notifications,
    updateUserProfileFields,
    signIn
  } = useAuth();

  const [activeSubSection, setActiveSubSection] = useState<
    'overview' | 'saved' | 'cases' | 'checklists' | 'notifications' | 'profile'
  >('overview');

  const [serviceCases, setServiceCases] = useState<ServiceCase[]>([]);
  const [customChecklists, setCustomChecklists] = useState<CustomChecklist[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // New Case Modal State
  const [isAddCaseOpen, setIsAddCaseOpen] = useState(false);
  const [newCaseData, setNewCaseData] = useState({
    title: '',
    agency: '',
    caseNumber: '',
    category: 'Agriculture',
    status: 'submitted' as CaseStatus,
    notes: '',
    estimatedCompletionDate: '',
  });

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({
    state: userProfile?.state || 'Maharashtra',
    occupation: userProfile?.occupation || 'Farmer / Kisan',
    annualIncome: userProfile?.annualIncome || 180000,
    category: userProfile?.category || 'OBC',
    age: userProfile?.age || 32,
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchUserData();
    }
  }, [currentUser]);

  const fetchUserData = async () => {
    if (!currentUser) return;
    setLoadingData(true);
    try {
      // Fetch cases
      const qCases = query(collection(db, 'service_cases'), where('userId', '==', currentUser.uid));
      const snapCases = await getDocs(qCases);
      const casesList: ServiceCase[] = [];
      snapCases.forEach((d) => {
        casesList.push({ id: d.id, ...(d.data() as Omit<ServiceCase, 'id'>) });
      });
      setServiceCases(casesList);

      // Fetch checklists
      const qChecklists = query(collection(db, 'custom_checklists'), where('userId', '==', currentUser.uid));
      const snapChecklists = await getDocs(qChecklists);
      const clList: CustomChecklist[] = [];
      snapChecklists.forEach((d) => {
        clList.push({ id: d.id, ...(d.data() as Omit<CustomChecklist, 'id'>) });
      });
      setCustomChecklists(clList);
    } catch (err) {
      console.warn('Error fetching dashboard records:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const newRecord = {
        userId: currentUser.uid,
        ...newCaseData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, 'service_cases'), newRecord);
      setServiceCases((prev) => [...prev, { id: docRef.id, ...newRecord }]);
      setIsAddCaseOpen(false);
      setNewCaseData({
        title: '',
        agency: '',
        caseNumber: '',
        category: 'Agriculture',
        status: 'submitted',
        notes: '',
        estimatedCompletionDate: '',
      });
    } catch (err) {
      console.error('Failed to create case:', err);
    }
  };

  const handleDeleteCase = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'service_cases', id));
      setServiceCases((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Failed to delete case:', err);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfileFields(profileForm);
    setProfileSavedMsg(true);
    setTimeout(() => setProfileSavedMsg(false), 2500);
  };

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case 'submitted':
        return <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">Submitted</span>;
      case 'under_review':
        return <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">Under Review</span>;
      case 'action_required':
        return <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">Action Required</span>;
      case 'approved':
        return <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">Approved</span>;
      case 'completed':
        return <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold">Completed</span>;
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
        <LayoutDashboard className="w-12 h-12 text-blue-600 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">Sign In for Your Personalized Citizen Dashboard</h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Save welfare schemes, track active government application cases, manage document checklists, and receive timely e-KYC deadline alerts.
        </p>
        <button
          onClick={signIn}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
        >
          <span>Sign In with Google</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Profile Summary Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center shadow-xs">
            {userProfile?.displayName?.charAt(0) || 'C'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Welcome, {userProfile?.displayName || 'Citizen'}
            </h2>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span>{userProfile?.email}</span>
              <span>•</span>
              <span className="font-semibold text-blue-700">{profileForm.state}</span>
              <span>•</span>
              <span>{profileForm.occupation}</span>
            </p>
          </div>
        </div>

        {/* Quick Nav Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'saved', label: `Saved Schemes (${savedSchemes.length})` },
            { key: 'cases', label: `Applications (${serviceCases.length})` },
            { key: 'notifications', label: `Alerts (${notifications.length})` },
            { key: 'profile', label: 'Profile Settings' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveSubSection(tab.key as any)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                activeSubSection === tab.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Subsections View */}
      {activeSubSection === 'overview' && (
        <div className="space-y-6">
          {/* Top Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div
              onClick={() => setActiveSubSection('saved')}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs cursor-pointer hover:border-slate-300 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Saved Schemes</span>
                <Bookmark className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{savedSchemes.length}</p>
              <span className="text-[10px] text-blue-600 font-medium">Ready to apply →</span>
            </div>

            <div
              onClick={() => setActiveSubSection('cases')}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs cursor-pointer hover:border-slate-300 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Applications</span>
                <FileText className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{serviceCases.length}</p>
              <span className="text-[10px] text-emerald-600 font-medium">Track progress →</span>
            </div>

            <div
              onClick={() => setActiveSubSection('notifications')}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs cursor-pointer hover:border-slate-300 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">e-KYC & Alerts</span>
                <Bell className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{notifications.length}</p>
              <span className="text-[10px] text-amber-600 font-medium">View updates →</span>
            </div>

            <div
              onClick={() => onNavigateTab('schemes')}
              className="bg-blue-600 text-white rounded-2xl p-4 space-y-1 shadow-xs cursor-pointer hover:bg-blue-700 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-100 uppercase tracking-wider">Find Schemes</span>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <p className="text-2xl font-bold text-white">100+</p>
              <span className="text-[10px] text-blue-100 font-medium">Browse catalog →</span>
            </div>
          </div>

          {/* Urgent Notifications Strip */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Active Government Notifications & e-KYC Updates</span>
              </h3>
              <button
                onClick={() => setActiveSubSection('notifications')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                View All
              </button>
            </div>

            <div className="space-y-2">
              {notifications.slice(0, 2).map((notif) => (
                <div
                  key={notif.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{notif.title}</span>
                      {notif.isUrgent && (
                        <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 rounded">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-[11px]">{notif.message}</p>
                  </div>

                  {notif.linkTab && (
                    <button
                      onClick={() => onNavigateTab(notif.linkTab!)}
                      className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Saved Schemes Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-blue-600" />
                <span>My Saved Welfare Schemes</span>
              </h3>
              <button
                onClick={() => setActiveSubSection('saved')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                Manage ({savedSchemes.length})
              </button>
            </div>

            {savedSchemes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedSchemes.slice(0, 2).map((sch) => (
                  <div key={sch.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-blue-700 uppercase">{sch.category}</span>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900">{sch.schemeName}</h4>
                      </div>
                      <button
                        onClick={() => removeSavedScheme(sch.id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{sch.benefitsSummary}</p>
                    <a
                      href={sch.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline pt-1"
                    >
                      <span>Go to Application Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                <p>You have not bookmarked any schemes yet.</p>
                <button
                  onClick={() => onNavigateTab('schemes')}
                  className="mt-2 text-blue-600 font-bold hover:underline"
                >
                  Explore Schemes Finder →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Saved Schemes Tab */}
      {activeSubSection === 'saved' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-blue-600" />
              <span>Saved Schemes Collection ({savedSchemes.length})</span>
            </h3>
            <button
              onClick={() => onNavigateTab('schemes')}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg shadow-xs transition cursor-pointer"
            >
              + Find More Schemes
            </button>
          </div>

          {savedSchemes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedSchemes.map((sch) => (
                <div key={sch.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {sch.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{sch.schemeName}</h4>
                    </div>
                    <button
                      onClick={() => removeSavedScheme(sch.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Remove from Saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{sch.benefitsSummary}</p>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      Saved on {new Date(sch.savedAt).toLocaleDateString()}
                    </span>
                    <a
                      href={sch.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition shadow-xs"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-slate-500 space-y-2">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <p>No schemes saved yet. Browse schemes to save your favorites!</p>
            </div>
          )}
        </div>
      )}

      {/* Applications / Cases Tracker Tab */}
      {activeSubSection === 'cases' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Government Application & Case Tracker</span>
            </h3>
            <button
              onClick={() => setIsAddCaseOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-2 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Application</span>
            </button>
          </div>

          {/* Add Application Modal */}
          {isAddCaseOpen && (
            <form onSubmit={handleCreateCase} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 text-sm">Track New Government Application</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Application Title / Scheme Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PM-KISAN 19th Tranche, Ration Card Addition"
                    value={newCaseData.title}
                    onChange={(e) => setNewCaseData({ ...newCaseData, title: e.target.value })}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Department / Agency *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dept of Agriculture, Food & Civil Supplies"
                    value={newCaseData.agency}
                    onChange={(e) => setNewCaseData({ ...newCaseData, agency: e.target.value })}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Acknowledgement / Application No.</label>
                  <input
                    type="text"
                    placeholder="e.g. MH-2025-APP-9981"
                    value={newCaseData.caseNumber}
                    onChange={(e) => setNewCaseData({ ...newCaseData, caseNumber: e.target.value })}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Current Status</label>
                  <select
                    value={newCaseData.status}
                    onChange={(e) => setNewCaseData({ ...newCaseData, status: e.target.value as CaseStatus })}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200"
                  >
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="action_required">Action Required</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCaseOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  Save Application
                </button>
              </div>
            </form>
          )}

          {/* Cases List */}
          {serviceCases.length > 0 ? (
            <div className="space-y-3">
              {serviceCases.map((c) => (
                <div key={c.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{c.title}</h4>
                      {getStatusBadge(c.status)}
                    </div>
                    <p className="text-slate-600">
                      <strong>Agency:</strong> {c.agency} {c.caseNumber && `• App No: ${c.caseNumber}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => handleDeleteCase(c.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-slate-500 space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p>No active applications tracked. Click "+ Add Application" to track your cases.</p>
            </div>
          )}
        </div>
      )}

      {/* Notifications Tab */}
      {activeSubSection === 'notifications' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600" />
              <span>Government Notifications & e-KYC Alerts</span>
            </h3>
          </div>

          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{n.title}</span>
                    {n.isUrgent && (
                      <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 rounded">
                        Urgent
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">{n.category}</span>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">{n.message}</p>
                {n.linkTab && (
                  <button
                    onClick={() => onNavigateTab(n.linkTab!)}
                    className="inline-flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline"
                  >
                    <span>Open in {n.linkTab.toUpperCase()}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Settings Tab */}
      {activeSubSection === 'profile' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 max-w-xl">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Citizen Profile & Scheme Preferences</span>
            </h3>
            <p className="text-xs text-slate-500">
              Update your socioeconomic details to get precise eligibility matches across all tabs.
            </p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">State of Residence</label>
              <select
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Occupation / Profession</label>
              <select
                value={profileForm.occupation}
                onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
                className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
              >
                {OCCUPATIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Annual Household Income (₹)</label>
              <input
                type="number"
                step={10000}
                value={profileForm.annualIncome}
                onChange={(e) => setProfileForm({ ...profileForm, annualIncome: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Social Category</label>
              <select
                value={profileForm.category}
                onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })}
                className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            {profileSavedMsg && (
              <div className="p-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
            >
              Save Profile Preferences
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
