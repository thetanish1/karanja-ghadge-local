import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { MapPin, ChevronRight, User, LogOut, FileText, CheckCircle } from 'lucide-react';
import { ProfileEditModal } from './ProfileEditModal.js';

interface NavbarProps {
  onOpenLocation: () => void;
  onOpenAccount: () => void;
  selectedAddress?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenLocation,
  onOpenAccount,
  selectedAddress = 'Home • Sector 14',
}) => {
  const { user, logout, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  // Initials from user or default "AK" (Akash Kumar from Figma design)
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AK';

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between border-b border-slate-100 select-none font-sans relative">
      
      {/* Deliver To Location Selector */}
      <button
        onClick={onOpenLocation}
        className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-90 transition group"
      >
        <div className="w-9 h-9 rounded-xl bg-[#e8f3ea] flex items-center justify-center text-[#1b5e39] flex-shrink-0">
          <MapPin className="w-4 h-4 text-[#1b5e39]" />
        </div>

        <div>
          <div className="text-[10px] text-[#6b7280] font-medium leading-none">
            Deliver to
          </div>
          <div className="text-xs font-bold text-[#111827] flex items-center gap-1 mt-0.5 leading-none">
            <span>{selectedAddress}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition" />
          </div>
        </div>
      </button>

      {/* User Profile Avatar with dropdown */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="w-8 h-8 rounded-full bg-[#fed7aa] text-[#c2410c] text-xs font-extrabold flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-xs cursor-pointer border border-amber-200"
          title="Account & Profile"
        >
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full rounded-full object-cover" />
          ) : (
            <span>{initials}</span>
          )}
        </button>

        {/* Profile Dropdown Menu */}
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-2.5 pb-2.5 mb-2 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-[#e8f3ea] text-[#1b5e39] font-extrabold flex items-center justify-center text-sm flex-shrink-0 overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Customer'}</div>
                <div className="text-[10px] text-slate-500 truncate">{user?.phone ? `+91 ${user.phone}` : 'No phone linked'}</div>
                <span className="inline-block text-[9px] font-extrabold text-[#1b5e39] bg-[#e8f3ea] px-1.5 py-0.2 rounded mt-0.5">
                  Customer
                </span>
              </div>
            </div>

            <div className="space-y-1">
              {isAuthenticated && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setProfileModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#1b5e39] transition text-left cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Edit Profile</span>
                </button>
              )}

              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAccount();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#1b5e39] transition text-left cursor-pointer"
              >
                <FileText className="w-4 h-4 text-slate-400" />
                <span>My Account & Orders</span>
              </button>

              {isAuthenticated && (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition text-left cursor-pointer border-t border-slate-100 mt-1 pt-2"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <ProfileEditModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} />

    </header>
  );
};
