import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Search,
  ChevronRight,
  Store,
  RefreshCw,
  Key,
} from 'lucide-react';
import { getCurrentGpsPosition, reverseGeocodeCoords, GeoLocationResult } from '../services/location.js';

interface DeliveryLocationScreenProps {
  onBack: () => void;
  onConfirm: (location: string) => void;
  currentAddress?: string;
}

export const DeliveryLocationScreen: React.FC<DeliveryLocationScreenProps> = ({
  onBack,
  onConfirm,
  currentAddress = 'Civil Lines, Karanja Lad',
}) => {
  const [selectedLocation, setSelectedLocation] = useState(currentAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [gpsData, setGpsData] = useState<GeoLocationResult | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [googleKeyInput, setGoogleKeyInput] = useState(
    () => localStorage.getItem('kgl_google_maps_api_key') || ''
  );

  const handleUseGpsLocation = async () => {
    try {
      setLocating(true);
      const coords = await getCurrentGpsPosition();
      const geo = await reverseGeocodeCoords(coords.lat, coords.lng);
      setGpsData(geo);
      const addr = geo.formattedAddress || 'Civil Lines, Karanja Lad';
      setSelectedLocation(addr);
      setSearchQuery(addr);
    } catch (e) {
      console.warn('GPS location error:', e);
      setSelectedLocation('Civil Lines, Karanja Lad');
      setSearchQuery('Civil Lines, Karanja Lad');
    } finally {
      setLocating(false);
    }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('kgl_google_maps_api_key', googleKeyInput.trim());
    setShowApiKeyModal(false);
    if (googleKeyInput.trim()) {
      handleUseGpsLocation();
    }
  };

  const karanjaLandmarks = [
    'Civil Lines, Karanja Lad',
    'Shivaji Chowk, Karanja',
    'Main Bazaar Market',
    'Station Road Crossing',
    'Near Old Bus Stand',
  ];

  return (
    <div className="min-h-screen bg-[#eaede9] flex justify-center items-center p-0 sm:p-4 select-none font-sans">
      <div className="w-full max-w-[400px] min-h-screen sm:min-h-[820px] bg-white rounded-none sm:rounded-[44px] shadow-xl flex flex-col justify-between relative border-0 sm:border border-slate-200/60 overflow-hidden">
        
        {/* Top Header matching Figma screenshot */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between relative z-20 bg-white/95 backdrop-blur-md">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition shadow-xs cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <h1 className="text-base font-bold text-[#111827]">
            Delivery location
          </h1>

          <button
            onClick={() => setShowApiKeyModal(true)}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shadow-xs cursor-pointer"
            title="Google Maps API Key Setup"
          >
            <Key className="w-4 h-4" />
          </button>
        </div>

        {/* 
          TOP HALF: REALTIME SATELLITE / TERRAIN VECTOR RADAR MAP
          Exact visual match of uploaded screenshot
        */}
        <div className="relative flex-1 bg-[#dbe8de] min-h-[300px] overflow-hidden flex items-center justify-center">
          {/* Vector Map Roads / Geometries */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400" preserveAspectRatio="none">
            <polygon points="0,0 220,0 180,180 0,120" fill="#d2e4d6" />
            <polygon points="260,0 400,0 400,240 280,180" fill="#cbdccf" />
            <polygon points="0,220 200,200 160,400 0,400" fill="#d4e6d8" />
            <polygon points="240,240 400,210 400,400 200,400" fill="#c7dad0" />
            <path d="M-20,130 L420,220" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" />
            <path d="M120,-20 L280,420" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            <path d="M220,-20 L40,420" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            <path d="M-20,300 L420,120" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
          </svg>

          {/* Shop Pin 1 (White rounded card with green icon) */}
          <div className="absolute top-12 left-12 bg-white rounded-2xl p-2.5 shadow-lg border border-slate-200/60 flex items-center justify-center">
            <Store className="w-5 h-5 text-[#1b5e39]" />
          </div>

          {/* Shop Pin 2 (White rounded card with green icon) */}
          <div className="absolute top-36 right-10 bg-white rounded-2xl p-2.5 shadow-lg border border-slate-200/60 flex items-center justify-center">
            <Store className="w-5 h-5 text-[#1b5e39]" />
          </div>

          {/* User Location Center Pin: Green circle with pin + "You are here" pill */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-[#1b5e39] flex items-center justify-center shadow-xl border-2 border-white/60">
              <MapPin className="w-7 h-7 text-white fill-white" />
            </div>

            <div className="mt-2 bg-white px-3.5 py-1 rounded-full shadow-lg text-[11px] font-bold text-[#111827] border border-slate-200/70 flex items-center gap-1.5">
              <span>{gpsData ? `GPS: ${gpsData.formattedAddress.slice(0, 18)}...` : 'You are here'}</span>
            </div>
          </div>
        </div>

        {/* BOTTOM SHEET: WHERE SHOULD WE DELIVER */}
        <div className="bg-white rounded-t-[36px] shadow-[0_-12px_40px_rgba(0,0,0,0.08)] p-6 pt-3 relative z-20 space-y-4">
          {/* Drag Pill */}
          <div className="flex justify-center pb-0.5">
            <div className="w-11 h-1.5 bg-slate-300 rounded-full" />
          </div>

          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1b5e39]">
              SET DELIVERY LOCATION
            </div>
            <h2 className="text-2xl font-black text-[#111827] tracking-tight mt-0.5">
              Where should we deliver?
            </h2>
            <p className="text-[13px] text-slate-500 mt-1">
              We'll show shops and products available near you.
            </p>
          </div>

          {/* 1. USE CURRENT LOCATION BUTTON (Exact Match to Figma Image) */}
          <button
            onClick={handleUseGpsLocation}
            disabled={locating}
            className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-[#1b5e39] text-left flex items-center justify-between transition cursor-pointer shadow-xs active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#e8f3ea] text-[#1b5e39] flex items-center justify-center flex-shrink-0">
                {locating ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <MapPin className="w-5 h-5 text-[#1b5e39] fill-[#1b5e39]/20" />
                )}
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#111827]">
                  {locating ? 'Acquiring GPS location...' : 'Use current location'}
                </div>
                <div className="text-xs text-slate-500 truncate max-w-[210px] mt-0.5">
                  {selectedLocation || 'Civil Lines, Karanja Lad'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>

          {/* Divider with "or" */}
          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs text-slate-400 font-medium">or</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* 2. MANUAL SEARCH INPUT */}
          <div className="flex items-center h-12 border border-slate-200 rounded-2xl px-3.5 bg-white shadow-xs focus-within:ring-2 focus-within:ring-[#1b5e39] focus-within:border-[#1b5e39] transition">
            <Search className="w-4 h-4 text-slate-400 mr-2.5 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search area, street or landmark"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedLocation(e.target.value);
              }}
              className="flex-1 text-xs text-[#111827] placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* Quick Town Landmark Chips */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {karanjaLandmarks.map((lm) => (
              <button
                key={lm}
                type="button"
                onClick={() => {
                  setSelectedLocation(lm);
                  setSearchQuery(lm);
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition border ${
                  selectedLocation === lm
                    ? 'bg-[#e8f3ea] text-[#1b5e39] border-[#1b5e39]'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                {lm}
              </button>
            ))}
          </div>

          {/* 3. CONFIRM THIS LOCATION BUTTON */}
          <button
            onClick={() => onConfirm(searchQuery.trim() || selectedLocation || 'Civil Lines, Karanja Lad')}
            className="w-full h-12 bg-[#1b5e39] hover:bg-[#164d2d] active:scale-[0.99] text-white font-bold text-sm rounded-2xl shadow-md transition flex items-center justify-center cursor-pointer mt-1"
          >
            Confirm this location
          </button>
        </div>

        {/* GOOGLE MAPS API KEY CONFIGURATION MODAL */}
        {showApiKeyModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[28px] p-5 w-full max-w-sm space-y-3.5 shadow-2xl border border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Google Location API Setup</h3>
                  <p className="text-[11px] text-slate-500">Enable live Google Geocoding & Places</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-snug">
                Enter your Google Maps JavaScript / Geocoding API Key. Browser GPS and OpenStreetMap fallbacks work automatically if left empty.
              </p>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Google API Key</label>
                <input
                  type="text"
                  placeholder="AIzaSy..."
                  value={googleKeyInput}
                  onChange={(e) => setGoogleKeyInput(e.target.value)}
                  className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-300 focus:border-[#1b5e39] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowApiKeyModal(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveApiKey}
                  className="flex-1 py-2 rounded-xl bg-[#1b5e39] text-white font-bold text-xs"
                >
                  Save & Test GPS
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
