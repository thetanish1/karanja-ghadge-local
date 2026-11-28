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
        <div className="px-5 pt-5 pb-3 flex items-center justify-between relative z-20 bg-white/95 backdrop-blur-md">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition shadow-xs cursor-pointer active:scale-95"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <h1 className="text-base font-bold text-[#111827] flex-1 text-center pr-10">
            Delivery location
          </h1>
        </div>

        {/* 
          TOP HALF: REALTIME SATELLITE / TERRAIN VECTOR RADAR MAP
          Exact visual match of uploaded screenshot
        */}
        <div className="relative flex-1 bg-[#dbe8de] min-h-[340px] overflow-hidden flex items-center justify-center">
          {/* Vector Map Roads / Geometries matching screenshot */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 450" preserveAspectRatio="none">
            {/* Soft land parcels in varying soft sage green shades */}
            <polygon points="0,0 230,0 190,160 0,220" fill="#d7e8dc" />
            <polygon points="250,0 400,0 400,180 270,120" fill="#cfe0d3" />
            <polygon points="120,60 260,30 200,240 70,210" fill="#c3d9c8" />
            <polygon points="0,240 180,210 140,450 0,450" fill="#d8e8dc" />
            <polygon points="220,240 400,180 400,450 180,450" fill="#c9dbce" />

            {/* Crisp white street lines */}
            {/* Diagonal road 1 (slanted downwards left to right) */}
            <line x1="-30" y1="310" x2="430" y2="180" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            {/* Diagonal road 2 (slanted upwards left to right) */}
            <line x1="-30" y1="120" x2="430" y2="240" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            {/* North-South road (slightly tilted) */}
            <line x1="230" y1="-20" x2="320" y2="470" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Diagonal cross street */}
            <line x1="160" y1="-20" x2="-20" y2="340" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />
          </svg>

          {/* Shop Pin 1 (Top-Left): White rounded card with soft shadow */}
          <div className="absolute top-[20%] left-[15%] bg-white rounded-2xl p-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center">
            <Store className="w-5 h-5 text-[#1b5e39]" />
          </div>

          {/* Shop Pin 2 (Middle-Right): White rounded card with soft shadow */}
          <div className="absolute top-[34%] right-[12%] bg-white rounded-2xl p-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center justify-center">
            <Store className="w-5 h-5 text-[#1b5e39]" />
          </div>

          {/* User Location Center Pin: Green circle with pin + "You are here" pill */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-13 h-13 rounded-full bg-[#1b5e39] flex items-center justify-center shadow-[0_8px_24px_rgba(27,94,57,0.35)] border-2 border-white/80">
              <MapPin className="w-6 h-6 text-white fill-white" />
            </div>

            <div className="mt-2.5 bg-white px-3.5 py-1 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-[11px] font-bold text-[#111827] border border-slate-200/60 flex items-center gap-1.5">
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

          {/* 3. CONFIRM THIS LOCATION BUTTON */}
          <button
            onClick={() => onConfirm(searchQuery.trim() || selectedLocation || 'Civil Lines, Karanja Lad')}
            className="w-full h-12 bg-[#1b5e39] hover:bg-[#164d2d] active:scale-[0.99] text-white font-bold text-sm rounded-2xl shadow-md transition flex items-center justify-center cursor-pointer mt-2"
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
