import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { Plus, CheckCircle2, Clock, AlertCircle, Trash2, ExternalLink, MapPin, Search, Filter, Bookmark, Edit3, ShieldAlert, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ServiceCase, SavedOffice, CustomChecklist, CaseStatus } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const STATUS_CONFIG: Record<CaseStatus, { label: string; color: string; bg: string; border: string }> = {
  submitted: { label: 'Submitted', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  under_review: { label: 'Under Agency Review', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
  action_required: { label: 'Action Required', color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' },
  approved: { label: 'Approved', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  completed: { label: 'Completed / Issued', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
};

export const MyCasesTracker: React.FC = () => {
  const { currentUser, signIn } = useAuth();
  const [cases, setCases] = useState<ServiceCase[]>([]);
  const [savedOffices, setSavedOffices] = useState<SavedOffice[]>([]);
  const [savedChecklists, setSavedChecklists] = useState<CustomChecklist[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'cases' | 'offices' | 'checklists'>('cases');

  // Modal for creating / editing case
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<ServiceCase | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    agency: '',
    caseNumber: '',
    category: 'Public Services',
    status: 'submitted' as CaseStatus,
    submissionDate: new Date().toISOString().split('T')[0],
    estimatedCompletionDate: '',
    notes: '',
  });

  useEffect(() => {
    if (!currentUser) {
      setCases([]);
      setSavedOffices([]);
      setSavedChecklists([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    // 1. Listen to Service Cases
    const casesQuery = query(
      collection(db, 'service_cases'),
      where('userId', '==', currentUser.uid)
    );
    const unsubCases = onSnapshot(
      casesQuery,
      (snapshot) => {
        const list: ServiceCase[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as any) });
        });
        setCases(list);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'service_cases');
      }
    );

    // 2. Listen to Saved Offices
    const officesQuery = query(
      collection(db, 'saved_offices'),
      where('userId', '==', currentUser.uid)
    );
    const unsubOffices = onSnapshot(
      officesQuery,
      (snapshot) => {
        const list: SavedOffice[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as any) });
        });
        setSavedOffices(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'saved_offices');
      }
    );

    // 3. Listen to Custom Checklists
    const checklistsQuery = query(
      collection(db, 'custom_checklists'),
      where('userId', '==', currentUser.uid)
    );
    const unsubChecklists = onSnapshot(
      checklistsQuery,
      (snapshot) => {
        const list: CustomChecklist[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as any) });
        });
        setSavedChecklists(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'custom_checklists');
      }
    );

    return () => {
      unsubCases();
      unsubOffices();
      unsubChecklists();
    };
  }, [currentUser]);

  const handleOpenModal = (c?: ServiceCase) => {
    if (c) {
      setEditingCase(c);
      setFormData({
        title: c.title,
        agency: c.agency,
        caseNumber: c.caseNumber || '',
        category: c.category || 'Public Services',
        status: c.status,
        submissionDate: c.submissionDate || '',
        estimatedCompletionDate: c.estimatedCompletionDate || '',
        notes: c.notes || '',
      });
    } else {
      setEditingCase(null);
      setFormData({
        title: '',
        agency: '',
        caseNumber: '',
        category: 'Public Services',
        status: 'submitted',
        submissionDate: new Date().toISOString().split('T')[0],
        estimatedCompletionDate: '',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !formData.title.trim() || !formData.agency.trim()) return;

    try {
      if (editingCase) {
        const docRef = doc(db, 'service_cases', editingCase.id);
        await updateDoc(docRef, {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
      } else {
        await addDoc(collection(db, 'service_cases'), {
          ...formData,
          userId: currentUser.uid,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving case:', error);
      handleFirestoreError(error, editingCase ? OperationType.UPDATE : OperationType.CREATE, 'service_cases');
    }
  };

  const handleDeleteCase = async (id: string) => {
    if (!confirm('Are you sure you want to remove this case tracker?')) return;
    try {
      await deleteDoc(doc(db, 'service_cases', id));
    } catch (error) {
      console.error('Error deleting case:', error);
      handleFirestoreError(error, OperationType.DELETE, `service_cases/${id}`);
    }
  };

  const handleDeleteOffice = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'saved_offices', id));
    } catch (error) {
      console.error('Error deleting office:', error);
      handleFirestoreError(error, OperationType.DELETE, `saved_offices/${id}`);
    }
  };

  const handleDeleteChecklist = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'custom_checklists', id));
    } catch (error) {
      console.error('Error deleting checklist:', error);
      handleFirestoreError(error, OperationType.DELETE, `custom_checklists/${id}`);
    }
  };

  const handleStatusQuickChange = async (caseId: string, newStatus: CaseStatus) => {
    try {
      await updateDoc(doc(db, 'service_cases', caseId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating status:', error);
      handleFirestoreError(error, OperationType.UPDATE, `service_cases/${caseId}`);
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto p-6 my-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="text-xl font-bold text-slate-900">Sign In to Access Your Citizen Case Tracker</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Sign in with your Google account to track ongoing applications, save government office bookmarks with Maps links, and sync your document preparation checklists across all devices.
            </p>
          </div>
          <button
            onClick={signIn}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
          >
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredCases = cases.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.agency.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.caseNumber && c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Citizen Case Tracker & Bookmarks
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Secure Firestore persistence for {currentUser.displayName || currentUser.email}
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Track New Application</span>
        </button>
      </div>

      {/* Sub-tabs for Cases / Saved Offices / Saved Checklists */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('cases')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === 'cases'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            My Applications ({cases.length})
          </button>
          <button
            onClick={() => setActiveSubTab('offices')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === 'offices'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Saved Offices ({savedOffices.length})
          </button>
          <button
            onClick={() => setActiveSubTab('checklists')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === 'checklists'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Saved Checklists ({savedChecklists.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'cases' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, agency, or case number..."
                className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 text-slate-800 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Agency Review</option>
                <option value="action_required">Action Required</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Cases Grid */}
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm shadow-xs">
              Loading your cases from Firestore...
            </div>
          ) : filteredCases.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
              <Clock className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-slate-900">No applications found</h4>
                <p className="text-xs text-slate-500">
                  {cases.length === 0
                    ? 'Start by tracking a driver license renewal, passport application, or benefit claim.'
                    : 'No cases match your filter.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenModal()}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl transition shadow-xs cursor-pointer"
              >
                Track First Application
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCases.map((c) => {
                const conf = STATUS_CONFIG[c.status] || STATUS_CONFIG.submitted;
                return (
                  <div
                    key={c.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs hover:border-slate-300 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                          {c.agency} • {c.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
                        {c.caseNumber && (
                          <p className="text-xs text-blue-600 font-mono">Case #{c.caseNumber}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleOpenModal(c)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-900 transition cursor-pointer"
                          title="Edit case"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCase(c.id)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          title="Delete case"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Status Pill & Selector */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${conf.bg} ${conf.color} ${conf.border}`}>
                        {conf.label}
                      </span>

                      <select
                        value={c.status}
                        onChange={(e) => handleStatusQuickChange(c.id, e.target.value as CaseStatus)}
                        className="bg-slate-50 text-slate-700 text-[11px] px-2 py-1 rounded-lg border border-slate-200 focus:outline-none"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="action_required">Action Required</option>
                        <option value="approved">Approved</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    {c.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/80 line-clamp-3">
                        {c.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Submitted: {c.submissionDate || 'N/A'}</span>
                      {c.estimatedCompletionDate && (
                        <span>Est. Completion: {c.estimatedCompletionDate}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'offices' && (
        <div className="space-y-4">
          {savedOffices.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2 shadow-xs">
              <MapPin className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-800">No saved offices</h4>
              <p className="text-xs text-slate-500">
                Use the "Office Locator" tab with Google Maps to search and bookmark public service facilities.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedOffices.map((office) => (
                <div
                  key={office.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs hover:border-slate-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">
                        {office.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{office.name}</h4>
                      {office.address && <p className="text-xs text-slate-500">{office.address}</p>}
                    </div>
                    <button
                      onClick={() => handleDeleteOffice(office.id)}
                      className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition cursor-pointer"
                      title="Remove bookmark"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {office.mapsUri && (
                    <a
                      href={office.mapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-semibold transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View on Google Maps</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'checklists' && (
        <div className="space-y-4">
          {savedChecklists.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2 shadow-xs">
              <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-800">No saved checklists</h4>
              <p className="text-xs text-slate-500">
                Use the "Document Checklists" tab to generate customized requirement lists and save them here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedChecklists.map((cl) => {
                const total = cl.items?.length || 0;
                const completed = cl.items?.filter((i) => i.completed).length || 0;
                return (
                  <div
                    key={cl.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs hover:border-slate-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">
                          {cl.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{cl.title}</h4>
                        <p className="text-xs text-slate-500">
                          {completed} of {total} items ready
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteChecklist(cl.id)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        title="Delete checklist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      {cl.items?.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className={`w-3.5 h-3.5 ${item.completed ? 'text-emerald-600' : 'text-slate-400'}`} />
                          <span className={item.completed ? 'line-through opacity-60' : ''}>{item.text}</span>
                        </div>
                      ))}
                      {total > 4 && (
                        <p className="text-[11px] text-slate-400 italic">+ {total - 4} more items</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal for Creating / Editing Service Case */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-lg shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {editingCase ? 'Edit Application Tracker' : 'Track New Government Service'}
            </h3>

            <form onSubmit={handleSaveCase} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Service / Application Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. REAL ID Driver License Renewal"
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Government Agency *</label>
                  <input
                    type="text"
                    required
                    value={formData.agency}
                    onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                    placeholder="e.g. California DMV, SSA, IRS"
                    className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Case / Confirmation #</label>
                  <input
                    type="text"
                    value={formData.caseNumber}
                    onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
                    placeholder="e.g. CA-9920194"
                    className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CaseStatus })}
                    className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  >
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Agency Review</option>
                    <option value="action_required">Action Required</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Submission Date</label>
                  <input
                    type="date"
                    value={formData.submissionDate}
                    onChange={(e) => setFormData({ ...formData, submissionDate: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Estimated Completion / Appointment Date</label>
                <input
                  type="date"
                  value={formData.estimatedCompletionDate}
                  onChange={(e) => setFormData({ ...formData, estimatedCompletionDate: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Personal Notes & Checklist</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Notes on appointment time, required documents brought, confirmation pin, or agency contact..."
                  className="w-full bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white h-24 resize-none transition"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-xs transition cursor-pointer"
                >
                  {editingCase ? 'Save Changes' : 'Create Case'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
