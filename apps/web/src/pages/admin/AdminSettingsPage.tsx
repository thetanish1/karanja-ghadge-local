import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.js';
import { formatPaiseToRupees, parseRupeesToPaise } from '@karanjaghadge/shared';
import { Settings, Shield, History, Save, AlertTriangle, RefreshCw, ArrowLeft, User, LogOut, Plus, Trash2, Megaphone, CheckCircle } from 'lucide-react';
import { ProfileEditModal } from '../../components/ProfileEditModal.js';

interface AdminSettingsPageProps {
  onBack?: () => void;
}

export const AdminSettingsPage: React.FC<AdminSettingsPageProps> = ({ onBack }) => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [deliveryFeeRupees, setDeliveryFeeRupees] = useState('0');
  const [platformFeeRupees, setPlatformFeeRupees] = useState('0');
  const [commissionPercent, setCommissionPercent] = useState('0');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Advertisement Management State
  const [ads, setAds] = useState<any[]>([]);
  const [showAddAdModal, setShowAddAdModal] = useState(false);
  const [adTitle, setAdTitle] = useState('');
  const [adTagline, setAdTagline] = useState('');
  const [adAdvertiserName, setAdAdvertiserName] = useState('');
  const [adAdvertiserPhone, setAdAdvertiserPhone] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adBadgeText, setAdBadgeText] = useState('Sponsored');
  const [adCategory, setAdCategory] = useState('retail');
  const [savingAd, setSavingAd] = useState(false);

  useEffect(() => {
    loadSettings();
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      const res = await api.getAdminAds();
      if (res.success && res.ads) {
        setAds(res.ads);
      }
    } catch (e) {
      console.warn('Failed to load admin ads:', e);
    }
  };

  const handleToggleAdActive = async (ad: any) => {
    try {
      const newActive = !ad.active;
      setAds((prev) => prev.map((a) => (a._id === ad._id ? { ...a, active: newActive } : a)));
      await api.updateAdminAd(ad._id, { active: newActive });
    } catch (err) {
      console.warn('Failed to toggle ad status:', err);
      loadAds();
    }
  };

  const handleDeleteAd = async (adId: string) => {
    if (!confirm('Are you sure you want to remove this advertisement?')) return;
    try {
      await api.deleteAdminAd(adId);
      setAds((prev) => prev.filter((a) => a._id !== adId));
    } catch (err) {
      console.warn('Failed to delete ad:', err);
    }
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle.trim() || !adAdvertiserName.trim()) {
      alert('Please fill in Ad Title and Advertiser Name.');
      return;
    }
    try {
      setSavingAd(true);
      const res = await api.createAdminAd({
        title: adTitle.trim(),
        tagline: adTagline.trim(),
        badgeText: adBadgeText.trim() || 'Sponsored',
        advertiserName: adAdvertiserName.trim(),
        advertiserPhone: adAdvertiserPhone.trim(),
        imageUrl: adImageUrl.trim() || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=80',
        category: adCategory,
        active: true,
      });

      if (res.success) {
        setShowAddAdModal(false);
        setAdTitle('');
        setAdTagline('');
        setAdAdvertiserName('');
        setAdAdvertiserPhone('');
        setAdImageUrl('');
        await loadAds();
        setMessage('New advertisement published successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create ad');
    } finally {
      setSavingAd(false);
    }
  };

  const loadSettings = async () => {
    try {
      setLoading(true);
      const [setsRes, logsRes] = await Promise.all([
        api.getSettings(),
        api.getAuditLogs(),
      ]);
      if (setsRes.success) {
        setSettings(setsRes.settings);
        setDeliveryFeeRupees(((setsRes.settings.DELIVERY_FEE_PAISE || 0) / 100).toString());
        setPlatformFeeRupees(((setsRes.settings.PLATFORM_FEE_PAISE || 0) / 100).toString());
        setCommissionPercent((setsRes.settings.COMMISSION_PERCENT || 0).toString());
      }
      if (logsRes.success) {
        setLogs(logsRes.logs);
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const dPaise = parseRupeesToPaise(deliveryFeeRupees);
      const pPaise = parseRupeesToPaise(platformFeeRupees);
      const comm = parseFloat(commissionPercent) || 0;

      await Promise.all([
        api.updateSetting('DELIVERY_FEE_PAISE', dPaise, 'Customer delivery fee in paise'),
        api.updateSetting('PLATFORM_FEE_PAISE', pPaise, 'Platform convenience fee in paise'),
        api.updateSetting('COMMISSION_PERCENT', comm, 'Shopkeeper sales commission percentage'),
      ]);

      setMessage('Platform settings updated successfully.');
      setTimeout(() => setMessage(''), 3000);
      await loadSettings();
    } catch (e: any) {
      alert(e.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-4 max-w-md mx-auto pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-200">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition"
              title="Back to Overview"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Settings className="w-4 h-4 text-purple-600" />
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fee Controls & Audit Log</h2>
        </div>
        <button onClick={loadSettings} className="p-1 text-slate-400 hover:text-slate-600">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold">
          {message}
        </div>
      )}

      {/* Admin Profile & Sign Out Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-extrabold flex-shrink-0 overflow-hidden">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span>{(user?.name || 'PA').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Platform Admin'}</h4>
            <p className="text-[10px] text-slate-500 truncate">{user?.email || 'admin@karanjacart.in'}</p>
            <span className="inline-block text-[9px] font-extrabold text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded mt-0.5">
              Super Administrator
            </span>
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="flex-1 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-200"
          >
            <User className="w-3.5 h-3.5 text-slate-500" />
            Edit Profile
          </button>
          <button
            type="button"
            onClick={async () => await logout()}
            className="flex-1 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer border border-red-200"
          >
            <LogOut className="w-3.5 h-3.5 text-red-500" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Warning Alert about Pilot zero-fee constraint */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 space-y-1">
        <div className="flex items-center gap-1.5 font-bold">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Pilot Phase Commitment: All Fees Default to 0</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          As agreed in the build plan, the pilot must operate with zero commission and ₹0 platform fee until 20-30 real orders are fulfilled.
        </p>
      </div>

      {/* Fee Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Monetization Settings</h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Customer Delivery Fee (₹)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={deliveryFeeRupees}
            onChange={(e) => setDeliveryFeeRupees(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <span className="text-[10px] text-slate-400">Currently ₹0 in pilot</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Customer Platform Fee (₹)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={platformFeeRupees}
            onChange={(e) => setPlatformFeeRupees(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <span className="text-[10px] text-slate-400">Currently ₹0 in pilot</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Shopkeeper Commission (%)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <span className="text-[10px] text-slate-400">Currently 0% in pilot</span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Updating...' : 'Save Settings'}</span>
        </button>
      </form>

      {/* Advertisements & Local Sponsorships Management */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-purple-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Advertisements & Spotlight Banners ({ads.length})
              </h3>
              <p className="text-[10px] text-slate-500">Karanja shopkeepers & local sponsored ads</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddAdModal(true)}
            className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] flex items-center gap-1 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Ad</span>
          </button>
        </div>

        {ads.length === 0 ? (
          <div className="text-center py-4 text-xs text-slate-400">
            No advertisements configured. Click "Add Ad" to promote a business.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {ads.map((ad) => (
              <div
                key={ad._id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0">
                    <img src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 truncate">{ad.title}</span>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${ad.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {ad.active ? 'ACTIVE' : 'PAUSED'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {ad.advertiserName} • {ad.advertiserPhone || 'No phone'}
                    </div>
                    <div className="text-[9px] text-slate-400 mt-0.5">
                      👀 {ad.impressions || 0} views • 👆 {ad.clicks || 0} clicks
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleToggleAdActive(ad)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                      ad.active
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-800'
                        : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                    }`}
                  >
                    {ad.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDeleteAd(ad._id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    title="Delete Ad"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE ADVERTISEMENT MODAL */}
      {showAddAdModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-sm w-full p-5 shadow-2xl space-y-3.5 border border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Create Advertisement</h3>
              </div>
              <button
                onClick={() => setShowAddAdModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAd} className="space-y-2.5 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase">Ad Headline / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Karan Bakery 20% Special Discount"
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  required
                  className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase">Short Offer Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Fresh cakes & pastries baked daily!"
                  value={adTagline}
                  onChange={(e) => setAdTagline(e.target.value)}
                  className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Advertiser / Shop Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Karan Bakery"
                    value={adAdvertiserName}
                    onChange={(e) => setAdAdvertiserName(e.target.value)}
                    required
                    className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="9423188901"
                    value={adAdvertiserPhone}
                    onChange={(e) => setAdAdvertiserPhone(e.target.value)}
                    className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase">Banner Image URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={adImageUrl}
                  onChange={(e) => setAdImageUrl(e.target.value)}
                  className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Badge Text</label>
                  <input
                    type="text"
                    value={adBadgeText}
                    onChange={(e) => setAdBadgeText(e.target.value)}
                    className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Category</label>
                  <select
                    value={adCategory}
                    onChange={(e) => setAdCategory(e.target.value)}
                    className="w-full mt-1 p-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600 bg-white"
                  >
                    <option value="retail">Retail Store</option>
                    <option value="bakery">Bakery / Food</option>
                    <option value="electronics">Electronics / Appliances</option>
                    <option value="fireworks">Fireworks</option>
                    <option value="services">Local Services</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAdModal(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAd}
                  className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
                >
                  {savingAd ? 'Publishing...' : 'Publish Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <History className="w-4 h-4 text-slate-500" />
          <span>Recent Sensitive Audit Trail ({logs.length})</span>
        </h3>

        <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
          {logs.map((log) => (
            <div key={log._id} className="py-2 text-[11px] space-y-0.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900">{log.action}</span>
                <span className="text-[10px] text-slate-400">
                  {new Date(log.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="text-slate-500">
                Target: <strong>{log.target}</strong> ({log.targetId || 'global'}) by {log.actorRole || 'admin'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <ProfileEditModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
    </div>
  );
};
