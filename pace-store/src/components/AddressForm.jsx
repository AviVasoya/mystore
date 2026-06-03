import { useState, useEffect } from 'react';
import { STATES, getCities } from '../data/india';
import { MapPin, ChevronDown, Search } from 'lucide-react';

export default function AddressForm({ value, onChange, showName = true, showPhone = true }) {
  const [citySearch, setCitySearch] = useState('');
  const [stateSearch, setStateSearch] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [manualCityMode, setManualCityMode] = useState(false);
  const cities = getCities(value.state);

  const set = (k, v) => onChange({ ...value, [k]: v });

  const filteredStates = STATES.filter(s => s.toLowerCase().includes(stateSearch.toLowerCase()));
  const filteredCities = cities.filter(c => c.toLowerCase().includes(citySearch.toLowerCase()));

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('[data-dropdown]')) {
        setShowStateDropdown(false);
        setShowCityDropdown(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="space-y-3">
      {showName && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium mb-1 block">Full Name <span className="text-red-500">*</span></label>
            <input className="input" placeholder="As on ID" value={value.name || ''} onChange={e => set('name', e.target.value)} required />
          </div>
          {showPhone && (
            <div>
              <label className="text-sm font-medium mb-1 block">Phone <span className="text-red-500">*</span></label>
              <input className="input" placeholder="10-digit mobile" maxLength={10} value={value.phone || ''} onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} required />
            </div>
          )}
        </div>
      )}

      <div>
        <label className="text-sm font-medium mb-1 block">House / Flat / Building Name <span className="text-red-500">*</span></label>
        <input id="houseName" name="houseName" className="input" placeholder="e.g. B-204, Sunshine Apartments" value={value.houseName || ''} onChange={e => set('houseName', e.target.value)} required />
      </div>

      <div>
        <label className="text-sm font-medium mb-1 block">Society / Colony / Area <span className="text-red-500">*</span></label>
        <input className="input" placeholder="e.g. Green Park Society" value={value.society || ''} onChange={e => set('society', e.target.value)} required />
      </div>

      <div>
        <label className="text-sm font-medium mb-1 block">Street / Road Name <span className="text-red-500">*</span></label>
        <input className="input" placeholder="e.g. MG Road, Station Road" value={value.street || ''} onChange={e => set('street', e.target.value)} required />
      </div>

      <div>
        <label className="text-sm font-medium mb-1 block">Landmark <span className="text-xs text-gray-400">(optional)</span></label>
        <input className="input" placeholder="e.g. Near City Mall, Opposite Railway Station" value={value.landmark || ''} onChange={e => set('landmark', e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* State Dropdown */}
        <div className="relative" data-dropdown onClick={e => e.stopPropagation()}>
          <label className="text-sm font-medium mb-1 block">State <span className="text-red-500">*</span></label>
          <div className="relative cursor-pointer" onClick={() => { setShowStateDropdown(s => !s); setShowCityDropdown(false); }}>
            <input className="input pr-8 cursor-pointer" placeholder="Select state" readOnly value={value.state || ''} />
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {showStateDropdown && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-60 overflow-hidden">
              <div className="p-2 border-b border-gray-100 dark:border-gray-700">
                <div className="relative">
                  <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input autoFocus className="input text-sm py-1.5 pl-7" placeholder="Search state..." value={stateSearch} onChange={e => setStateSearch(e.target.value)} onClick={e => e.stopPropagation()} />
                </div>
              </div>
              <div className="overflow-y-auto max-h-44">
                {filteredStates.map(s => (
                  <button key={s} className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${value.state === s ? 'bg-gray-100 dark:bg-gray-700 font-medium' : ''}`}
                    onClick={() => { onChange({ ...value, state: s, city: '' }); setShowStateDropdown(false); setStateSearch(''); }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* City Dropdown */}
        <div className="relative" data-dropdown onClick={e => e.stopPropagation()}>
          <label className="text-sm font-medium mb-1 block">City <span className="text-red-500">*</span></label>
          <div className="relative cursor-pointer" onClick={() => { if (value.state) { setShowCityDropdown(c => !c); setShowStateDropdown(false); } }}>
            <input className={`input pr-8 ${!value.state ? 'opacity-50' : 'cursor-pointer'}`} placeholder={value.state ? 'Select city' : 'Select state first'} readOnly value={value.city || ''} />
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {showCityDropdown && value.state && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-60 overflow-hidden">
              <div className="p-2 border-b border-gray-100 dark:border-gray-700">
                <div className="relative">
                  <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input autoFocus className="input text-sm py-1.5 pl-7" placeholder="Search city..." value={citySearch} onChange={e => setCitySearch(e.target.value)} onClick={e => e.stopPropagation()} />
                </div>
              </div>
              <div className="overflow-y-auto max-h-44">
                {filteredCities.length > 0 ? filteredCities.map(c => (
                  <button key={c} className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${value.city === c ? 'bg-gray-100 dark:bg-gray-700 font-medium' : ''}`}
                    onClick={() => { set('city', c); setShowCityDropdown(false); setCitySearch(''); setManualCityMode(false); }}>
                    {c}
                  </button>
                )) : (
                  <div className="px-3 py-4 text-sm text-gray-400 text-center">
                    {citySearch ? 'No match' : 'No cities listed'}
                    <button className="block mx-auto mt-1 text-blue-500 underline text-xs" onClick={() => { set('city', citySearch || 'Other'); setShowCityDropdown(false); }}>
                      Type manually
                    </button>
                  </div>
                )}
                <button className="w-full text-left px-3 py-2 text-xs text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 border-t border-gray-100 dark:border-gray-700"
                  onClick={() => { setManualCityMode(true); setShowCityDropdown(false); setCitySearch(''); }}>
                  + Enter manually
                </button>
              </div>
            </div>
          )}
          {/* Manual city input if not in list */}
          {value.state && manualCityMode && (
            <input className="input mt-1 text-sm" placeholder="Type city name" value={value.city} onChange={e => set('city', e.target.value)} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium mb-1 block">Pincode <span className="text-red-500">*</span></label>
          <input className="input" placeholder="6-digit pincode" maxLength={6} value={value.pincode || ''} onChange={e => set('pincode', e.target.value.replace(/\D/g, ''))} required />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Address Type</label>
          <select className="input" value={value.addressType || 'home'} onChange={e => set('addressType', e.target.value)}>
            <option value="home">🏠 Home</option>
            <option value="work">🏢 Work / Office</option>
            <option value="other">📍 Other</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// Helper to build full address string
export const buildFullAddress = (addr) => {
  return [addr.houseName, addr.society, addr.street, addr.landmark, addr.city, addr.state, addr.pincode]
    .filter(Boolean).join(', ');
};
