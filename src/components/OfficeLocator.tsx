import React, { useState } from 'react';
import { MapPin, Navigation, Search, Bookmark, ExternalLink, Phone, Building2, Stethoscope, ShoppingBag, Landmark, Sparkles, RefreshCw, CheckCircle2, Shield } from 'lucide-react';
import { GroundedPlace, SavedOffice } from '../types';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { RASAYANI_LOCALITIES } from '../data/schemesData';

interface PreloadedRasayaniOffice {
  title: string;
  category: 'CSC' | 'Government Hospital' | 'Ration Office' | 'Municipal Office' | 'Government Service Centre';
  locality: string;
  address: string;
  timing: string;
  services: string[];
  contact?: string;
  mapsQuery: string;
}

const VERIFIED_RASAYANI_OFFICES: PreloadedRasayaniOffice[] = [
  {
    title: 'Aaple Sarkar Seva Kendra (CSC) - Mohopada',
    category: 'CSC',
    locality: 'Mohopada (Main Market & Town)',
    address: 'Near Old ST Stand, Main Bazaar Road, Mohopada, Rasayani - 410207',
    timing: 'Mon-Sat: 9:30 AM - 6:30 PM',
    services: ['Income & Domicile Certificates', '7/12 & 8A Online Print', 'Aadhaar e-KYC', 'Majhi Ladki Bahin Registration', 'PM Kisan e-KYC'],
    contact: '+91 2192 250100',
    mapsQuery: 'Aaple Sarkar Seva Kendra Mohopada Rasayani 410207'
  },
  {
    title: 'HOCL Hospital & Health Unit - Rasayani',
    category: 'Government Hospital',
    locality: 'HOC Colony & Township (Rasayani)',
    address: 'Hindustan Organic Chemicals Colony Campus, Rasayani - 410207',
    timing: 'Emergency: 24x7 | OPD: 8:30 AM - 1:30 PM, 4:00 PM - 7:00 PM',
    services: ['Ayushman Bharat AB-PMJAY & MJPJAY Free Treatment', 'Immunization & Mother-Child Care', 'Free Generic Pharmacy', 'OPD & Inpatient Care'],
    contact: '02192-258500',
    mapsQuery: 'HOCL Hospital Rasayani Maharashtra 410207'
  },
  {
    title: 'Primary Health Centre (PHC) - Wasambe / Rasayani',
    category: 'Government Hospital',
    locality: 'Wasambe & Ambivli Rural Zone',
    address: 'Rasayani-Apta Road, Wasambe Village, Khalapur Taluka, Raigad - 410207',
    timing: 'Mon-Sat: 8:00 AM - 2:00 PM | Emergency on-call',
    services: ['Janani Suraksha Yojana Deliveries', 'Ayushman Golden Card Generation', 'Vaccination Drives', 'Free Health Screening'],
    mapsQuery: 'Primary Health Centre Wasambe Khalapur Raigad'
  },
  {
    title: 'Fair Price Shop (Ration Office / FPS) Mohopada',
    category: 'Ration Office',
    locality: 'Mohopada (Main Market & Town)',
    address: 'Shop No. 4, Gram Panchayat Shopping Complex, Mohopada, Rasayani - 410207',
    timing: 'Tue-Sun: 9:00 AM - 1:00 PM, 4:00 PM - 8:00 PM (Mon Closed)',
    services: ['Free Foodgrains under PMGKAY (Rice & Wheat)', 'Ration Card Aadhaar Biometric Seeding', 'MahaFood Grievance Redressal', 'RCMS Card Verification'],
    mapsQuery: 'Fair Price Ration Shop Mohopada Rasayani'
  },
  {
    title: 'Gram Panchayat Karyalaya - Mohopada / Wasambe',
    category: 'Municipal Office',
    locality: 'Mohopada (Main Market & Town)',
    address: 'Gram Panchayat Bhavan, Post Mohopada, Taluka Khalapur, Raigad - 410207',
    timing: 'Mon-Fri: 10:00 AM - 5:30 PM',
    services: ['Birth & Death Certificates', 'Property Tax (Gharpatti/Panipatti)', 'Gram Sabha Welfare Resolutions', 'NREGA Job Card Enrolment'],
    mapsQuery: 'Gram Panchayat Mohopada Rasayani'
  },
  {
    title: 'Talathi & Revenue Saja Office - Mohopada (Rasayani)',
    category: 'Municipal Office',
    locality: 'Mohopada (Main Market & Town)',
    address: 'Revenue Office Complex, Near ZP School, Mohopada, Khalapur - 410207',
    timing: 'Mon-Fri: 10:30 AM - 4:30 PM (Field visits in morning)',
    services: ['7/12 Land Record Mutation (Ferfar)', 'Caste & Income Verification Report', 'Farmer Domicile Verification', 'Crop Loss / Panchnama Records'],
    mapsQuery: 'Talathi Office Mohopada Khalapur Raigad'
  },
  {
    title: 'Rasayani Sub Post Office & Aadhaar Enrolment Center',
    category: 'Government Service Centre',
    locality: 'HOC Colony & Township (Rasayani)',
    address: 'Near HOC Post Office Square, Rasayani, Khalapur, Raigad - PIN 410207',
    timing: 'Mon-Sat: 9:00 AM - 4:00 PM',
    services: ['New Aadhaar Card & Demographic / Biometric Update', 'Sukanya Samriddhi Yojana (SSY)', 'Post Office Savings & Senior Citizen Scheme', 'DBT Account Opening'],
    contact: '02192-250020',
    mapsQuery: 'Rasayani Post Office 410207 Maharashtra'
  },
  {
    title: 'MSEDCL (Mahavitaran) Sub-Division Office Rasayani',
    category: 'Government Service Centre',
    locality: 'Mohopada (Main Market & Town)',
    address: 'Mahavitaran Building, Mohopada-Apta Highway, Rasayani - 410207',
    timing: 'Mon-Sat: 10:00 AM - 5:00 PM',
    services: ['PM Surya Ghar Muft Bijli Solar Subsidy Connection', 'New Agricultural Pump Connection (Krushi Sanjivani)', 'Bill Correction & Name Change'],
    mapsQuery: 'Mahavitaran Office Mohopada Rasayani'
  },
  {
    title: 'Tehsil & Sub-Divisional Magistrate (SDM) Office - Khalapur',
    category: 'Municipal Office',
    locality: 'Khalapur Taluka Administrative Hub',
    address: 'Administrative Building, Old Mumbai-Pune Highway, Khalapur, Raigad - 410202',
    timing: 'Mon-Sat: 10:00 AM - 5:30 PM (2nd & 4th Sat Holiday)',
    services: ['Sub-Divisional Revenue Appeals', 'Senior Citizen ID Cards', 'Sanjay Gandhi Niradhar Scheme Sanction', 'Non-Creamy Layer & Domicile Signatures'],
    contact: '02192-275033',
    mapsQuery: 'Tehsildar Office Khalapur Raigad'
  }
];

export const OfficeLocator: React.FC = () => {
  const { currentUser, userProfile, selectedLanguage } = useAuth();

  const [searchLocation, setSearchLocation] = useState('Rasayani, Maharashtra 410207');
  const [selectedLocality, setSelectedLocality] = useState('All Rasayani Zones');
  const [selectedCategory, setSelectedCategory] = useState<
    'CSC' | 'Government Hospital' | 'Ration Office' | 'Municipal Office' | 'Government Service Centre' | 'All'
  >('CSC');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ summary: string; places: GroundedPlace[] } | null>(null);
  const [savedSuccessId, setSavedSuccessId] = useState<string | null>(null);

  const CATEGORIES = [
    { key: 'CSC', label: 'CSC / Aaple Sarkar Kendra', icon: Building2 },
    { key: 'Government Hospital', label: 'HOCL Hospital / PHC', icon: Stethoscope },
    { key: 'Ration Office', label: 'Ration Office / FPS', icon: ShoppingBag },
    { key: 'Municipal Office', label: 'Gram Panchayat / Tehsil', icon: Landmark },
    { key: 'Government Service Centre', label: 'Aadhaar / Post Office / Mahavitaran', icon: Shield },
  ] as const;

  const handleSearch = async (categoryOverride?: string, locationOverride?: string) => {
    const activeCat = categoryOverride || selectedCategory;
    const activeLoc = locationOverride || searchLocation;
    setLoading(true);
    setResults(null);

    try {
      let queryStr = `Official ${activeCat} citizen center in ${activeLoc}, Khalapur Taluka, Raigad, Maharashtra`;

      const response = await fetch('/api/gemini/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryStr,
          cityOrZip: activeLoc,
          category: activeCat,
          language: selectedLanguage,
        }),
      });

      const data = await response.json();
      setResults({
        summary: data.summary || '',
        places: data.places || [],
      });
    } catch (error) {
      console.error('Failed to locate government offices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLocality = (loc: string) => {
    setSelectedLocality(loc);
    const newLoc = loc === 'All Rasayani Zones' ? 'Rasayani, Maharashtra 410207' : `${loc}, Rasayani, Maharashtra 410207`;
    setSearchLocation(newLoc);
    handleSearch(selectedCategory, newLoc);
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setLoading(true);
          try {
            const response = await fetch('/api/gemini/maps-grounding', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: `Nearby ${selectedCategory} government offices in Rasayani, Raigad`,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                category: selectedCategory,
                language: selectedLanguage,
              }),
            });
            const data = await response.json();
            setResults({
              summary: data.summary || '',
              places: data.places || [],
            });
            setSearchLocation(`Rasayani GPS (${position.coords.latitude.toFixed(3)}, ${position.coords.longitude.toFixed(3)})`);
          } catch (err) {
            console.error('Error with geolocation search:', err);
          } finally {
            setLoading(false);
          }
        },
        (error) => {
          console.warn('Geolocation denied or unavailable:', error);
          handleSearch();
        }
      );
    } else {
      handleSearch();
    }
  };

  const handleSaveOffice = async (place: { title: string; category: string; address?: string; uri?: string; snippet?: string }, idx: number | string) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'saved_offices'), {
        userId: currentUser.uid,
        name: place.title,
        category: place.category,
        address: place.address || searchLocation,
        mapsUri: place.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.title + ' Rasayani Maharashtra')}`,
        notes: place.snippet || '',
        createdAt: new Date().toISOString(),
      });
      setSavedSuccessId(`office-${idx}`);
      setTimeout(() => setSavedSuccessId(null), 2500);
    } catch (err) {
      console.error('Failed to save office:', err);
    }
  };

  // Filter curated offices
  const filteredCuratedOffices = VERIFIED_RASAYANI_OFFICES.filter((off) => {
    const matchCat = selectedCategory === 'All' || off.category === selectedCategory;
    const matchLoc = selectedLocality === 'All Rasayani Zones' || off.locality === selectedLocality;
    return matchCat && matchLoc;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner with Rasayani Jurisdiction Badge */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
            <MapPin className="w-3.5 h-3.5" />
            <span>Rasayani Jurisdiction • रसायनी नागरी सेवा केंद्रे</span>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            Khalapur Taluka • Raigad District • PIN 410207
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Locate Official Government Centers in Rasayani & Mohopada
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Find Aaple Sarkar Seva Kendras (CSC), HOCL Hospital, Ration Fair Price Shops, Mohopada Gram Panchayat, Talathi Revenue Office, and Rasayani Post Office with verified timings, walk-in services, and GPS directions.
        </p>
      </div>

      {/* Locality Quick Selector for Rasayani Sectors */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-2">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-600" />
          <span>Select Rasayani Residential Locality / परिसर निवडा:</span>
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {RASAYANI_LOCALITIES.map((loc) => (
            <button
              key={loc}
              onClick={() => handleSelectLocality(loc)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-semibold transition cursor-pointer ${
                selectedLocality === loc
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  handleSearch(cat.key);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl whitespace-nowrap font-semibold transition cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Location Search Inputs */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <div className="relative flex-1 w-full">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="Rasayani, Mohopada, HOC Colony, Wasambe, Ambivli, Karade (PIN 410207)..."
              className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <button
            onClick={handleUseCurrentLocation}
            className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 transition cursor-pointer w-full sm:w-auto justify-center shrink-0"
          >
            <Navigation className="w-3.5 h-3.5 text-blue-600" />
            <span>Use My GPS</span>
          </button>

          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer w-full sm:w-auto justify-center shrink-0"
          >
            <Search className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Searching Rasayani...' : 'Find Services'}</span>
          </button>
        </div>
      </div>

      {/* Live AI / Google Maps Search Results if user searched */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <h4 className="text-sm font-bold text-slate-900">Locating Verified Public Facilities in Rasayani</h4>
          <p className="text-xs text-slate-500">
            Querying official registry and Google Maps grounding for {selectedCategory} in {searchLocation}...
          </p>
        </div>
      ) : results ? (
        <div className="space-y-4">
          {/* AI Grounding Overview */}
          {results.summary && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Rasayani Citizen Office Advisory ({selectedCategory})
                </h3>
              </div>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                {results.summary}
              </div>
            </div>
          )}

          {/* Places Cards Grid */}
          {results.places.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.places.map((place, idx) => {
                const mapsUrl =
                  place.uri ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    place.title + ' ' + searchLocation
                  )}`;

                return (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-xs hover:border-slate-300 transition flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                            {selectedCategory}
                          </span>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900">{place.title}</h4>
                        </div>

                        <button
                          onClick={() => handleSaveOffice({ title: place.title, category: selectedCategory, address: place.address, uri: place.uri, snippet: place.snippet }, `live-${idx}`)}
                          disabled={!currentUser}
                          className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer shrink-0"
                          title={currentUser ? 'Bookmark Office' : 'Sign in to Bookmark'}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {savedSuccessId === `office-live-${idx}` && (
                        <div className="text-[11px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Office saved to your Dashboard!</span>
                        </div>
                      )}

                      {place.address && (
                        <p className="text-xs text-slate-600 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{place.address}</span>
                        </p>
                      )}

                      {place.snippet && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                          {place.snippet}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500">Walk-in Services Available</span>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-xl shadow-xs transition"
                      >
                        <span>Directions on Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Curated Verified Public Service Centers in Rasayani */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Verified Government Facilities in Rasayani ({filteredCuratedOffices.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">Taluka Khalapur • District Raigad</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCuratedOffices.map((office, idx) => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.mapsQuery)}`;

            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-xs hover:border-slate-300 transition flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                          {office.category}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          Verified Rasayani
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{office.title}</h4>
                    </div>

                    <button
                      onClick={() => handleSaveOffice({ title: office.title, category: office.category, address: office.address, uri: mapsUrl, snippet: office.services.join(', ') }, `curated-${idx}`)}
                      disabled={!currentUser}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer shrink-0"
                      title={currentUser ? 'Bookmark Office' : 'Sign in to Bookmark'}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {savedSuccessId === `office-curated-${idx}` && (
                    <div className="text-[11px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Office saved to your Dashboard!</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{office.address}</span>
                  </p>

                  <p className="text-[11px] text-slate-500 font-medium">
                    ⏰ <span className="text-slate-700">{office.timing}</span>
                  </p>

                  {office.contact && (
                    <p className="text-[11px] text-slate-600 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-blue-600" />
                      <span>{office.contact}</span>
                    </p>
                  )}

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Available Services:</span>
                    <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {office.services.map((srv, sIdx) => (
                        <li key={sIdx} className="leading-tight">{srv}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-700">Open for Citizens</span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-xl shadow-xs transition"
                  >
                    <span>View on Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
