import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.js';
import {
  ArrowLeft,
  Plus,
  Search,
  Phone,
  MessageCircle,
  MapPin,
  Tag,
  CheckCircle,
  Briefcase,
  Users,
  Wrench,
  X,
  AlertCircle,
  Sparkles,
  Truck,
  BookOpen,
  Zap,
} from 'lucide-react';

interface ServicesPageProps {
  onBack: () => void;
  onOpenAuth?: () => void;
}

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services', icon: '🌟' },
  { id: 'electrical', label: 'Electrical & Wiring', icon: '⚡' },
  { id: 'plumbing', label: 'Plumbing & Water', icon: '🔧' },
  { id: 'carpentry', label: 'Carpentry & Furniture', icon: '🪚' },
  { id: 'transport', label: 'Tempo & Transport', icon: '🚚' },
  { id: 'tuition', label: 'Tuition & Education', icon: '📚' },
  { id: 'repair', label: 'Appliance Repair', icon: '🛠️' },
  { id: 'cleaning', label: 'Cleaning & Housekeeping', icon: '🧹' },
  { id: 'other', label: 'Other Daily Help', icon: '🤝' },
];

export const ServicesPage: React.FC<ServicesPageProps> = ({ onBack, onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState<'all' | 'offer' | 'request'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Service Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('electrical');
  const [type, setType] = useState<'offer' | 'request'>('offer');
  const [providerName, setProviderName] = useState(user?.name || '');
  const [providerPhone, setProviderPhone] = useState(user?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.phone || '');
  const [location, setLocation] = useState('Civil Lines, Karanja (Ghadge)');
  const [pricing, setPricing] = useState('₹250 per visit');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  useEffect(() => {
    loadServices();
  }, [selectedCategory, selectedType]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (selectedType !== 'all') params.type = selectedType;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getServices(params);
      if (res.success && res.services) {
        setServices(res.services);
      }
    } catch (e) {
      console.warn('Failed to load services:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadServices();
  };

  const handleOpenCreateModal = () => {
    if (!isAuthenticated && onOpenAuth) {
      onOpenAuth();
      return;
    }
    setProviderName(user?.name || '');
    setProviderPhone(user?.phone || '');
    setWhatsappNumber(user?.phone || '');
    setModalError('');
    setShowCreateModal(true);
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    if (!title.trim() || !description.trim()) {
      setModalError('Please fill in title and description.');
      return;
    }
    if (!providerPhone || providerPhone.length < 10) {
      setModalError('Please enter a valid 10-digit contact number.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.createService({
        title: title.trim(),
        description: description.trim(),
        category,
        type,
        providerName: providerName.trim() || 'Karanja Resident',
        providerPhone: providerPhone.trim(),
        whatsappNumber: whatsappNumber.trim() || providerPhone.trim(),
        location: location.trim() || 'Karanja (Ghadge)',
        pricing: pricing.trim() || 'Negotiable',
      });

      if (res.success) {
        setShowCreateModal(false);
        setTitle('');
        setDescription('');
        setSuccessToast('Your service has been posted! People in Karanja can now contact you.');
        setTimeout(() => setSuccessToast(''), 4000);
        await loadServices();
      } else {
        setModalError('Failed to post service');
      }
    } catch (err: any) {
      setModalError(err.message || 'Error posting service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to remove this service listing?')) return;
    try {
      await api.deleteService(serviceId);
      setServices((prev) => prev.filter((s) => s._id !== serviceId));
    } catch (err) {
      console.warn('Failed to delete service:', err);
    }
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-28 font-sans select-none min-h-screen bg-[#f8faf9]">
      
      {/* 1. Header */}
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-[#111827] leading-tight">
              Karanja Services
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">
              स्थानिक सेवा व मदत • Community Marketplace
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="h-10 px-3.5 bg-[#1b5e39] hover:bg-[#164d2d] active:scale-95 text-white font-bold text-xs rounded-full shadow-md transition flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Post Service</span>
        </button>
      </div>

      {/* Success Notification */}
      {successToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* 2. Hero Community Banner */}
      <div className="relative bg-gradient-to-r from-[#175233] to-[#1e6942] rounded-[24px] p-4 text-white overflow-hidden shadow-sm">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-extrabold mb-1.5">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Karanja Hyperlocal Connect</span>
          </div>
          <h2 className="text-base font-black tracking-tight leading-snug">
            Need Help or Want to Offer a Service?
          </h2>
          <p className="text-xs text-white/80 mt-1 leading-snug">
            Electricians, plumbers, repairers, tutors, tempos & daily help in Karanja Lad. Contact providers directly via Phone or WhatsApp!
          </p>
        </div>
      </div>

      {/* 3. Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="flex-1 flex items-center h-12 border border-[#e2e8f0] rounded-[20px] px-3.5 bg-white shadow-xs focus-within:ring-2 focus-within:ring-[#1b5e39]">
          <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search plumber, electrician, tempo, tuition..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 text-xs text-[#111827] placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="h-12 px-4 rounded-[20px] bg-[#1b5e39] text-white text-xs font-bold hover:bg-[#164d2d] transition cursor-pointer"
        >
          Search
        </button>
      </form>

      {/* 4. Type Switcher Pills */}
      <div className="flex gap-2">
        <button
          onClick={() => setSelectedType('all')}
          className={`flex-1 py-2 rounded-2xl text-xs font-bold transition cursor-pointer text-center ${
            selectedType === 'all'
              ? 'bg-[#1b5e39] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
          }`}
        >
          All Listings
        </button>
        <button
          onClick={() => setSelectedType('offer')}
          className={`flex-1 py-2 rounded-2xl text-xs font-bold transition cursor-pointer text-center ${
            selectedType === 'offer'
              ? 'bg-[#1b5e39] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
          }`}
        >
          Offering Service (देणारे)
        </button>
        <button
          onClick={() => setSelectedType('request')}
          className={`flex-1 py-2 rounded-2xl text-xs font-bold transition cursor-pointer text-center ${
            selectedType === 'request'
              ? 'bg-[#1b5e39] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
          }`}
        >
          Requests (गरज असलेले)
        </button>
      </div>

      {/* 5. Horizontal Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {SERVICE_CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#1b5e39] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* 6. Services List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-32 bg-slate-200 rounded-[24px]" />
          <div className="h-32 bg-slate-200 rounded-[24px]" />
          <div className="h-32 bg-slate-200 rounded-[24px]" />
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-[24px] p-8 text-center border border-slate-200 space-y-2">
          <div className="text-3xl">🤝</div>
          <h3 className="text-sm font-bold text-slate-800">No Services Found</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Be the first to post your skill or requirement in Karanja Lad!
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="mt-2 px-5 py-2 rounded-full bg-[#1b5e39] text-white font-bold text-xs"
          >
            Post Service Now
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((item) => {
            const isOffer = item.type === 'offer';
            const cleanPhone = (item.providerPhone || '').replace(/[^\d+]/g, '');
            const cleanWa = (item.whatsappNumber || item.providerPhone || '').replace(/\D/g, '').slice(-10);

            return (
              <div
                key={item._id}
                className="bg-white rounded-[24px] border border-slate-200/90 shadow-xs p-4 space-y-3 hover:border-[#1b5e39] transition"
              >
                {/* Top Strip */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isOffer
                          ? 'bg-[#e8f3ea] text-[#1b5e39]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isOffer ? '🛠️ Offering Service' : '📢 Service Needed'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full capitalize">
                      {item.category}
                    </span>
                  </div>

                  <span className="text-xs font-black text-[#1b5e39]">
                    {item.pricing || 'Negotiable'}
                  </span>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-sm font-bold text-[#111827] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Location & Provider Info */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex-wrap gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[10px] text-slate-700">
                      {(item.providerName || 'K')[0]}
                    </div>
                    <span className="font-bold text-slate-800">{item.providerName}</span>
                    <span className="text-slate-300">•</span>
                    <span className="flex items-center gap-0.5 text-slate-500">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {item.location}
                    </span>
                  </div>

                  {/* Actions: Direct Phone Call & WhatsApp Button */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${cleanPhone}`}
                      onClick={() => {
                        if (!navigator.userAgent.match(/Android|iPhone|iPad/i)) {
                          alert(`Contacting ${item.providerName} at ${item.providerPhone}`);
                        }
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#1b5e39] text-white font-bold text-[11px] flex items-center gap-1.5 hover:bg-[#164d2d] transition shadow-xs active:scale-95"
                      title="Direct Phone Call"
                    >
                      <Phone className="w-3.5 h-3.5 fill-white" />
                      <span>Call</span>
                    </a>

                    {cleanWa && (
                      <a
                        href={`https://wa.me/91${cleanWa}?text=${encodeURIComponent(`Namaste ${item.providerName}, I saw your service post "${item.title}" on AapnaCart Karanja.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-full bg-[#eaf7ee] text-[#25D366] border border-[#25D366]/30 font-bold text-[11px] flex items-center gap-1.5 hover:bg-emerald-100 transition shadow-xs active:scale-95"
                        title="WhatsApp Chat"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {/* Delete if creator or admin */}
                    {(user?.roles?.includes('admin') || (item.userId && user?.id === item.userId)) && (
                      <button
                        onClick={() => handleDeleteService(item._id)}
                        className="p-1.5 rounded-full text-slate-400 hover:text-red-600 transition"
                        title="Delete listing"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* POST A SERVICE / REQUEST MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-[32px] sm:rounded-[32px] max-w-md w-full shadow-2xl p-6 relative animate-in fade-in slide-in-from-bottom-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#e8f3ea] text-[#1b5e39] flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Post Local Service or Request</h3>
                  <p className="text-[11px] text-slate-500">Connect directly with people in Karanja Lad</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="mt-3 p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateService} className="space-y-3.5 mt-4">
              {/* Type selector */}
              <div>
                <label className="text-[11px] font-bold text-slate-700">What are you posting?</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setType('offer')}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      type === 'offer'
                        ? 'bg-[#1b5e39] text-white border-[#1b5e39]'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    🛠️ I Offer a Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('request')}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      type === 'request'
                        ? 'bg-[#f97316] text-white border-[#f97316]'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    📢 I Need Help / Service
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Title / Service Name</label>
                <input
                  type="text"
                  placeholder="e.g. Expert RO & Tap Plumber / Need Home Tutor for 9th"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none bg-white font-medium"
                  >
                    <option value="electrical">Electrical & Wiring</option>
                    <option value="plumbing">Plumbing & Water</option>
                    <option value="carpentry">Carpentry & Furniture</option>
                    <option value="transport">Tempo & Transport</option>
                    <option value="tuition">Tuition & Education</option>
                    <option value="repair">Appliance Repair</option>
                    <option value="cleaning">Cleaning & Housekeeping</option>
                    <option value="other">Other Daily Help</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Pricing / Rate / Budget</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹200 / visit, Negotiable"
                    value={pricing}
                    onChange={(e) => setPricing(e.target.value)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  placeholder="Explain the work you do or what exact service you need..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Your Name</label>
                  <input
                    type="text"
                    value={providerName}
                    onChange={(e) => setProviderName(e.target.value)}
                    required
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Area / Locality in Karanja</label>
                  <input
                    type="text"
                    placeholder="e.g. Civil Lines, Shivaji Chowk"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Phone Number (Calling)</label>
                  <input
                    type="tel"
                    placeholder="9823456789"
                    value={providerPhone}
                    onChange={(e) => setProviderPhone(e.target.value)}
                    required
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">WhatsApp Number</label>
                  <input
                    type="tel"
                    placeholder="9823456789"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1b5e39] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#1b5e39] text-white text-xs font-bold hover:bg-[#164d2d] flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{submitting ? 'Publishing...' : 'Publish Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
