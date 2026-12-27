import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Building2,
  MessageSquare,
  Upload,
  Video,
  X,
  CheckCircle2,
  AlertCircle,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  ALL_AREA_UNITS,
  PROPERTY_CATEGORIES,
  getDefaultUnitForSelection,
  getExtentsForSelection,
} from '../config/brand';
import {
  addExternalVideoMedia,
  createProperty,
  deleteProperty,
  deletePropertyMedia,
  fetchInquiries,
  fetchProperties,
  seedSamplePropertiesToSupabase,
  updateInquiryStatus,
  updateProperty,
  uploadPropertyMediaFile,
} from '../services/propertyService';
import { ApprovalType, Inquiry, Property, PropertyMedia, PropertyStatus } from '../types/property';

type ActiveTab = 'listings' | 'inquiries';

const emptyForm = {
  title: '',
  category: PROPERTY_CATEGORIES[0].title,
  property_type: PROPERTY_CATEGORIES[0].subtypes[0],
  extent_label: '1 Acre',
  description: '',
  price: 0,
  price_label: '',
  area_value: 1,
  area_unit: 'Acres' as Property['area_unit'],
  location: '',
  approval_type: 'HMDA' as ApprovalType,
  rera_number: '',
  facing: 'East / North',
  road_width: '40 ft Blacktop',
  status: 'Available' as PropertyStatus,
  amenitiesText: '',
  landmarksText: '',
  latitude: '',
  longitude: '',
  google_maps_url: '',
  video_url: '',
  cover_image: '',
  featured: true,
};

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ActiveTab>('listings');
  const [properties, setProperties] = useState<Property[]>([]);
  const [isDemoData, setIsDemoData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Modal / Form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingMedia, setEditingMedia] = useState<PropertyMedia[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [pendingImages, setPendingImages] = useState<File[]>([]);
  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null);
  const [externalVideoUrl, setExternalVideoUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const subtypeOptions = useMemo(() => {
    const found = PROPERTY_CATEGORIES.find((c) => c.title === form.category);
    return found ? found.subtypes : PROPERTY_CATEGORIES.flatMap((c) => c.subtypes);
  }, [form.category]);

  const extentPresets = useMemo(
    () => getExtentsForSelection(form.category, form.property_type),
    [form.category, form.property_type]
  );

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const { data, isDemo } = await fetchProperties();
      setProperties(data);
      setIsDemoData(isDemo);
      if (isSupabaseConfigured) {
        const inq = await fetchInquiries();
        setInquiries(inq);
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedSamples = async () => {
    if (!isSupabaseConfigured) {
      showToast('err', 'Configure Supabase environment variables first.');
      return;
    }
    setSeeding(true);
    try {
      const count = await seedSamplePropertiesToSupabase();
      showToast('ok', `Loaded ${count} editable sample properties into your database!`);
      await loadData();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to seed sample properties');
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setEditingMedia([]);
    setForm(emptyForm);
    setPendingImages([]);
    setPendingVideoFile(null);
    setExternalVideoUrl('');
    setModalOpen(true);
  };

  const openEditModal = (prop: Property) => {
    setEditingId(prop.id);
    setEditingMedia(prop.media || []);
    setForm({
      title: prop.title,
      category: prop.category || PROPERTY_CATEGORIES[0].title,
      property_type: prop.property_type || PROPERTY_CATEGORIES[0].subtypes[0],
      extent_label: prop.extent_label || `${prop.area_value} ${prop.area_unit}`,
      description: prop.description,
      price: prop.price,
      price_label: prop.price_label,
      area_value: prop.area_value,
      area_unit: prop.area_unit,
      location: prop.location,
      approval_type: prop.approval_type,
      rera_number: prop.rera_number || '',
      facing: prop.facing,
      road_width: prop.road_width,
      status: prop.status,
      amenitiesText: (prop.amenities || []).join(', '),
      landmarksText: (prop.nearby_landmarks || []).join(', '),
      latitude: prop.latitude != null ? String(prop.latitude) : '',
      longitude: prop.longitude != null ? String(prop.longitude) : '',
      google_maps_url: prop.google_maps_url || '',
      video_url: prop.video_url || '',
      cover_image: prop.cover_image || '',
      featured: prop.featured,
    });
    setPendingImages([]);
    setPendingVideoFile(null);
    setExternalVideoUrl('');
    setModalOpen(true);
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      showToast('err', 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        property_type: form.property_type.trim() || null,
        extent_label: form.extent_label.trim() || `${form.area_value} ${form.area_unit}`,
        description: form.description.trim(),
        price: Number(form.price) || 0,
        price_label: form.price_label.trim(),
        area_value: Number(form.area_value) || 0,
        area_unit: form.area_unit,
        location: form.location.trim(),
        approval_type: form.approval_type,
        rera_number: form.rera_number.trim() || null,
        facing: form.facing.trim(),
        road_width: form.road_width.trim(),
        status: form.status,
        amenities: form.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        nearby_landmarks: form.landmarksText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        google_maps_url: form.google_maps_url.trim() || null,
        video_url: form.video_url.trim() || null,
        cover_image: form.cover_image.trim() || null,
        featured: form.featured,
      };

      let savedProp: Property;
      if (editingId && !editingId.startsWith('demo-')) {
        savedProp = await updateProperty(editingId, payload);
      } else {
        savedProp = await createProperty(payload);
      }

      // Upload selected images to Supabase Storage (`property-media`)
      let firstUploadedImageUrl = savedProp.cover_image || '';
      for (let i = 0; i < pendingImages.length; i++) {
        const mediaRow = await uploadPropertyMediaFile(
          savedProp.id,
          pendingImages[i],
          'image',
          editingMedia.length + i
        );
        if (!firstUploadedImageUrl) firstUploadedImageUrl = mediaRow.url;
      }

      if (firstUploadedImageUrl && !savedProp.cover_image) {
        await updateProperty(savedProp.id, { cover_image: firstUploadedImageUrl });
      }

      // Upload video file if provided
      if (pendingVideoFile) {
        await uploadPropertyMediaFile(
          savedProp.id,
          pendingVideoFile,
          'video',
          editingMedia.length + pendingImages.length + 1
        );
      }

      // Save external video URL if provided
      if (externalVideoUrl.trim()) {
        await addExternalVideoMedia(
          savedProp.id,
          externalVideoUrl.trim(),
          editingMedia.length + pendingImages.length + 2
        );
      }

      showToast('ok', editingId ? 'Listing updated successfully.' : 'Listing created successfully.');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save listing');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProperty = async (prop: Property) => {
    if (prop.id.startsWith('demo-')) {
      showToast('err', 'Demo listings cannot be deleted; create a live Supabase listing.');
      return;
    }
    if (!window.confirm(`Delete "${prop.title}" permanently?`)) return;
    try {
      await deleteProperty(prop.id);
      showToast('ok', 'Listing deleted.');
      await loadData();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleRemoveMedia = async (media: PropertyMedia) => {
    try {
      await deletePropertyMedia(media);
      setEditingMedia((prev) => prev.filter((m) => m.id !== media.id));
      showToast('ok', 'Media removed.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to remove media');
    }
  };

  const handleInquiryStatus = async (id: string, status: Inquiry['status']) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      showToast('ok', 'Inquiry status updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EA] pt-24 pb-20 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#dfd4bc] pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9e7316]">
              VK Real Estates Control Center
            </span>
            <h1 className="mt-1 font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-xs text-[#4F635B]">
              Signed in as <span className="font-semibold text-[#0E3B2E]">{user?.email}</span> (Authorized Admin)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isDemoData && isSupabaseConfigured && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedSamples}
                className="btn-outline-gold px-4 py-2.5 text-xs"
              >
                {seeding ? 'Seeding...' : 'Load 6 Editable Sample Properties'}
              </button>
            )}
            <button type="button" onClick={openCreateModal} className="btn-gold">
              <Plus className="h-4 w-4" />
              New Property Listing
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="btn-outline-gold px-4 py-2.5 text-xs"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`mt-6 flex items-center gap-2.5 rounded-xl border p-4 text-sm ${
              toast.type === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
            )}
            {toast.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
          <button
            type="button"
            onClick={() => setActiveTab('listings')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:px-5 sm:text-sm ${
              activeTab === 'listings'
                ? 'bg-[#0E3B2E] text-[#f2dc91] shadow-md'
                : 'border border-[#dfd4bc] bg-white text-[#4F635B] hover:border-[#b8891e]'
            }`}
          >
            <Building2 className="h-4 w-4" />
            All Properties ({properties.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:px-5 sm:text-sm ${
              activeTab === 'inquiries'
                ? 'bg-[#0E3B2E] text-[#f2dc91] shadow-md'
                : 'border border-[#dfd4bc] bg-white text-[#4F635B] hover:border-[#b8891e]'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Leads &amp; Inquiries ({inquiries.length})
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="mt-10 flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#b8891e] border-t-transparent" />
          </div>
        ) : activeTab === 'listings' ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((prop) => (
              <div key={prop.id} className="glass-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-[#d4af37]/50 bg-[#FAF7F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9e7316]">
                      {prop.category || prop.approval_type}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-[#4F635B]">
                      {prop.featured && <Star className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />}
                      {prop.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-bold text-[#0E3B2E]">
                    {prop.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#4F635B]">
                    {prop.location} &bull; {prop.extent_label || `${prop.area_value} ${prop.area_unit}`}
                  </p>
                  <p className="mt-3 text-sm font-bold text-[#9e7316]">{prop.price_label}</p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#e9e1cf] pt-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(prop)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#dfd4bc] bg-[#FAF7F0] py-2 text-xs font-semibold text-[#0E3B2E] hover:border-[#b8891e] hover:text-[#9e7316]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProperty(prop)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {inquiries.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center text-sm text-[#4F635B]">
                No inquiries recorded yet. Customer inquiries submitted from property pages or the
                contact form will appear here.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-serif text-xl font-bold text-[#0E3B2E]">
                        {inq.name}
                      </h3>
                      {inq.property_title && (
                        <span className="rounded-full border border-[#d4af37]/45 bg-[#FAF7F0] px-3 py-0.5 text-xs font-semibold text-[#9e7316]">
                          {inq.property_title}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#4F635B]">
                      {inq.email} &bull; {inq.phone}
                    </p>
                    {inq.message && (
                      <p className="mt-3 text-sm text-[#384F47]">&ldquo;{inq.message}&rdquo;</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatus(inq.id, e.target.value as Inquiry['status'])
                      }
                      className="rounded-lg border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#0E3B2E] outline-none focus:border-[#b8891e]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Property Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0E3B2E]/65 p-3 backdrop-blur-md sm:p-4">
          <div className="glass-card-gold max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#e9e1cf] pb-4">
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E] sm:text-3xl">
                {editingId ? 'Edit Property Listing' : 'Create New Property Listing'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#4F635B] hover:bg-[#FAF7F0] hover:text-[#0E3B2E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Property Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Vikarabad Green Farm Estate"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Location / District / Village / City *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Vikarabad, Telangana"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>

                {/* Category & Property Type */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Property Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      const found = PROPERTY_CATEGORIES.find((c) => c.title === nextCat);
                      const nextType = found ? found.subtypes[0] : form.property_type;
                      const nextUnit = getDefaultUnitForSelection(nextCat, nextType);
                      setForm({
                        ...form,
                        category: nextCat,
                        property_type: nextType,
                        area_unit: nextUnit,
                      });
                    }}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  >
                    {PROPERTY_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Property Sub-Type *
                  </label>
                  <select
                    value={form.property_type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      const nextUnit = getDefaultUnitForSelection(form.category, nextType);
                      setForm({ ...form, property_type: nextType, area_unit: nextUnit });
                    }}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  >
                    {subtypeOptions.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Numeric Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Display Price Label *
                  </label>
                  <input
                    required
                    value={form.price_label}
                    onChange={(e) => setForm({ ...form, price_label: e.target.value })}
                    placeholder="e.g. ₹25 Lakhs / Acre"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>

                {/* Land Extent */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Extent / Size Label (Flexible)
                  </label>
                  <input
                    list="extent-presets"
                    value={form.extent_label}
                    onChange={(e) => setForm({ ...form, extent_label: e.target.value })}
                    placeholder="e.g. 20 Guntas, 5 Acres, 300 Sq. Yds"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                  <datalist id="extent-presets">
                    {extentPresets.map((ext) => (
                      <option key={ext} value={ext} />
                    ))}
                  </datalist>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Area Value *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={form.area_value}
                      onChange={(e) => setForm({ ...form, area_value: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">Unit</label>
                    <select
                      value={form.area_unit}
                      onChange={(e) =>
                        setForm({ ...form, area_unit: e.target.value as Property['area_unit'] })
                      }
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-2.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    >
                      {ALL_AREA_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Approval & Status */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Approval Type
                  </label>
                  <select
                    value={form.approval_type}
                    onChange={(e) =>
                      setForm({ ...form, approval_type: e.target.value as ApprovalType })
                    }
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  >
                    <option value="HMDA">HMDA</option>
                    <option value="DTCP">DTCP</option>
                    <option value="RERA">RERA</option>
                    <option value="GHMC">GHMC</option>
                    <option value="Clear Title">Clear Title</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    RERA / Patta / Passbook Note
                  </label>
                  <input
                    value={form.rera_number}
                    onChange={(e) => setForm({ ...form, rera_number: e.target.value })}
                    placeholder="e.g. P02400007812 or Clear Patta"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as PropertyStatus })}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  >
                    <option value="Available">Available</option>
                    <option value="Fast Selling">Fast Selling</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">Facing</label>
                  <input
                    value={form.facing}
                    onChange={(e) => setForm({ ...form, facing: e.target.value })}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Road Width
                  </label>
                  <input
                    value={form.road_width}
                    onChange={(e) => setForm({ ...form, road_width: e.target.value })}
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Google Maps Link (Optional)
                  </label>
                  <input
                    value={form.google_maps_url}
                    onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">Latitude</label>
                  <input
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    placeholder="17.3364"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">Longitude</label>
                  <input
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    placeholder="77.9048"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-xs font-semibold text-[#0E3B2E]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#0E3B2E]"
                />
                Feature this property on the Homepage &amp; Featured Properties page
              </label>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Amenities (comma separated)
                  </label>
                  <input
                    value={form.amenitiesText}
                    onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
                    placeholder="Borewell, Drip Irrigation, 24/7 Security"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Nearby Landmarks (comma separated)
                  </label>
                  <input
                    value={form.landmarksText}
                    onChange={(e) => setForm({ ...form, landmarksText: e.target.value })}
                    placeholder="10 mins to Vikarabad, 15 mins to ORR"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
              </div>

              {/* Media Uploaders */}
              <div className="space-y-4 rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] p-4">
                <h3 className="text-sm font-semibold text-[#0E3B2E]">
                  Property Media (Supabase Storage: property-media)
                </h3>

                {editingMedia.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {editingMedia.map((m) => (
                      <div key={m.id} className="relative overflow-hidden rounded-lg border border-[#dfd4bc]">
                        {m.media_type === 'image' ? (
                          <img src={m.url} alt="" className="h-20 w-full object-cover" />
                        ) : (
                          <div className="flex h-20 items-center justify-center bg-[#0E3B2E] text-xs text-[#f2dc91]">
                            Video
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveMedia(m)}
                          className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-rose-700 hover:text-rose-900"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#0E3B2E]">
                      <Upload className="h-3.5 w-3.5 text-[#b8891e]" />
                      Upload Multiple Images
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => setPendingImages(Array.from(e.target.files || []))}
                      className="w-full text-xs text-[#4F635B] file:mr-3 file:rounded-lg file:border-0 file:bg-[#0E3B2E] file:px-3 file:py-1.5 file:text-[#f2dc91]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#0E3B2E]">
                      <Video className="h-3.5 w-3.5 text-[#b8891e]" />
                      Upload Walkthrough Video (MP4)
                    </label>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      onChange={(e) => setPendingVideoFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-[#4F635B] file:mr-3 file:rounded-lg file:border-0 file:bg-[#0E3B2E] file:px-3 file:py-1.5 file:text-[#f2dc91]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Cover Image URL (Optional — or upload images below)
                  </label>
                  <input
                    value={form.cover_image}
                    onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-[#dfd4bc] bg-white px-3.5 py-2 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Or Paste External Video URL (YouTube / Vimeo / MP4)
                  </label>
                  <input
                    value={externalVideoUrl}
                    onChange={(e) => setExternalVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-xl border border-[#dfd4bc] bg-white px-3.5 py-2 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline-gold px-5 py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-gold px-6 py-2.5 text-xs">
                  {saving ? 'Saving...' : editingId ? 'Update Listing' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
