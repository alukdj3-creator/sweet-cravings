import { motion } from 'motion/react';
import {
  ArrowLeft,
  Cake,
  Check,
  CloudUpload,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Lock,
  LogOut,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_THEME,
  ManagedCakeItem,
  ManagedGalleryPhoto,
  ManagedReviewItem,
  SiteConfigData,
  THEME_PRESETS,
  ThemeColors,
  useSiteContent,
} from '../context/SiteContentContext';
import { CATEGORY_FILTERS, CakeArtVariant, CakeCategory } from '../data/cakes';
import { OWNER_EMAIL } from '../lib/firebase';
import { CakeVisual } from './CakeVisual';
import { ImageFieldControl } from './ImageFieldControl';

type AdminTab = 'theme' | 'cakes' | 'business' | 'about' | 'gallery';

const EDITABLE_CATEGORIES: Exclude<CakeCategory, 'All'>[] = CATEGORY_FILTERS.filter(
  (c): c is { id: Exclude<CakeCategory, 'All'>; label: string } => c.id !== 'All'
).map((c) => c.id);

const ART_VARIANTS: { value: CakeArtVariant; label: string }[] = [
  { value: 'chocolate-truffle', label: 'Chocolate Truffle' },
  { value: 'red-velvet', label: 'Red Velvet' },
  { value: 'black-forest', label: 'Black Forest' },
  { value: 'white-forest', label: 'White Forest' },
  { value: 'strawberry-cream', label: 'Strawberry Cream' },
  { value: 'blueberry-cheesecake', label: 'Blueberry Cheesecake' },
  { value: 'vanilla-birthday', label: 'Vanilla Birthday' },
  { value: 'premium-oreo', label: 'Premium Oreo' },
  { value: 'wedding-custom', label: 'Wedding Tiered' },
  { value: 'cupcake-box', label: 'Cupcake Box' },
];

const THEME_COLOR_FIELDS: { key: keyof ThemeColors; label: string; hint: string }[] = [
  { key: 'cream', label: 'Main Background', hint: 'Page canvas & header' },
  { key: 'creamCard', label: 'Card Surface', hint: 'Cake cards & form panels' },
  { key: 'blush', label: 'Secondary Accent', hint: 'Soft highlights & tags' },
  { key: 'blushDeep', label: 'Accent Hover', hint: 'Secondary button hover' },
  { key: 'cocoa', label: 'Primary Brand & Buttons', hint: 'Headings, footer & main CTAs' },
  { key: 'cocoaHover', label: 'Button Hover & Body Ink', hint: 'Primary button hover & body text' },
  { key: 'cocoaMuted', label: 'Muted Labels', hint: 'Subtitles & small metadata' },
  { key: 'hairline', label: 'Borders & Dividers', hint: 'Subtle section borders' },
];

interface AdminPanelProps {
  onExitAdmin: () => void;
}

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const {
    siteConfig,
    allCakes,
    allGallery,
    allReviews,
    hasCloudConfig,
    cloudError,
    authReady,
    isSigningIn,
    user,
    isOwner,
    setPreviewTheme,
    signInAsOwner,
    signOutOwner,
    refreshAdminContent,
    seedDefaultsToCloud,
    saveSiteConfig,
    saveCake,
    deleteCake,
    saveGalleryPhoto,
    deleteGalleryPhoto,
    saveReview,
    deleteReview,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<AdminTab>('cakes');
  const [configDraft, setConfigDraft] = useState<SiteConfigData>(siteConfig);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Cake editor modal state
  const [editingCake, setEditingCake] = useState<ManagedCakeItem | null>(null);
  const [ingredientsText, setIngredientsText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Gallery editor state
  const [editingPhoto, setEditingPhoto] = useState<ManagedGalleryPhoto | null>(null);
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState<string | null>(null);

  // Review editor state
  const [editingReview, setEditingReview] = useState<ManagedReviewItem | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  useEffect(() => {
    setConfigDraft(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    return () => {
      setPreviewTheme(null);
    };
  }, [setPreviewTheme]);

  const flashBanner = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  };

  const handleSignIn = async () => {
    if (isSigningIn) return;
    setStatusBanner(null);
    try {
      await signInAsOwner();
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Google Sign-In cancelled or failed.');
    }
  };

  const handleSeedCloud = async () => {
    setSaving(true);
    try {
      await seedDefaultsToCloud();
      flashBanner('ok', 'Website catalog & settings saved to cloud database. Ready to edit anything!');
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Failed to initialize cloud database.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfigDraft = async (next: SiteConfigData = configDraft) => {
    setSaving(true);
    try {
      await saveSiteConfig(next);
      flashBanner('ok', 'All changes saved live across your website.');
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Could not save site changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleThemeFieldChange = (key: keyof ThemeColors, value: string) => {
    const nextTheme = { ...configDraft.theme, [key]: value };
    setConfigDraft((prev) => ({ ...prev, theme: nextTheme }));
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      setPreviewTheme(nextTheme);
    }
  };

  const openNewCakeEditor = () => {
    setEditingCake({
      id: `cake-${Date.now()}`,
      name: '',
      basePrice: 599,
      categories: ['Birthday Cakes'],
      shortMeta: 'Signature · Fresh Cream',
      description: '',
      ingredients: ['Fresh Cream', 'Belgian Cocoa', 'Pure Butter'],
      servings: '500g (4–6 slices)',
      prepTime: 'Freshly prepared in 3 hrs',
      egglessAvailable: true,
      image: '/src/assets/images/cake_chocolate_truffle_1797176790377.jpg',
      artVariant: 'chocolate-truffle',
      featuredTag: '',
      sortOrder: allCakes.length,
      active: true,
    });
    setIngredientsText('Fresh Cream, Belgian Cocoa, Pure Butter');
  };

  const openExistingCakeEditor = (cake: ManagedCakeItem) => {
    setEditingCake({ ...cake });
    setIngredientsText(cake.ingredients.join(', '));
  };

  const handleSaveCake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCake) return;
    if (!editingCake.name.trim() || !editingCake.description.trim()) {
      flashBanner('err', 'Please fill in Cake Name and Description.');
      return;
    }
    const parsedIngredients = ingredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await saveCake({
        ...editingCake,
        ingredients: parsedIngredients.length > 0 ? parsedIngredients : ['Fresh Cream'],
      });
      setEditingCake(null);
      flashBanner('ok', `"${editingCake.name}" saved to live menu.`);
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Could not save cake.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleCakeActive = async (cake: ManagedCakeItem) => {
    setSaving(true);
    try {
      await saveCake({ ...cake, active: !cake.active });
      flashBanner('ok', `${cake.name} is now ${!cake.active ? 'visible on menu' : 'hidden from menu'}.`);
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Failed to toggle visibility.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCake = async (cakeId: string) => {
    setSaving(true);
    try {
      await deleteCake(cakeId);
      setConfirmDeleteId(null);
      flashBanner('ok', 'Cake deleted from catalog.');
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Failed to delete cake.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    if (!editingPhoto.title.trim() || !editingPhoto.image.trim()) {
      flashBanner('err', 'Please provide a gallery photo and title.');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryPhoto(editingPhoto);
      setEditingPhoto(null);
      flashBanner('ok', 'Gallery photo saved.');
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Failed to save gallery photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    if (!editingReview.name.trim() || !editingReview.quote.trim()) {
      flashBanner('err', 'Please provide customer name and review quote.');
      return;
    }
    setSaving(true);
    try {
      await saveReview(editingReview);
      setEditingReview(null);
      flashBanner('ok', 'Customer review saved.');
    } catch (err) {
      flashBanner('err', err instanceof Error ? err.message : 'Failed to save review.');
    } finally {
      setSaving(false);
    }
  };

  // --- STRICT AUTH & OWNER LOCK SCREEN ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#3D2314] flex items-center justify-center p-6">
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] px-8 py-7 text-center shadow-sm">
          <p className="font-serif text-xl font-semibold">Checking Owner Session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#3D2314] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] shadow-[0_20px_50px_-15px_rgba(61,35,20,0.2)] p-7 sm:p-9 text-center space-y-5"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#F7E6E8] text-[#3D2314] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#705446]">Owner-Locked Control Center</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Master Admin Panel</h1>
            <p className="text-sm text-[#583521] leading-relaxed">
              Sign in with the registered Sweet Cravings owner Google account to edit cakes, photos, prices, text, and
              theme colors.
            </p>
          </div>

          {statusBanner && (
            <p
              role="alert"
              className="text-xs font-medium px-4 py-2.5 rounded-xl bg-[#F7E6E8] text-[#9B2335]"
            >
              {statusBanner.text}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleSignIn}
              className="w-full py-3 px-6 rounded-full bg-[#3D2314] text-[#FFFDF9] text-sm font-medium hover:bg-[#583521] disabled:opacity-65 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {isSigningIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2.5 px-6 rounded-full bg-[#FAF6F0] border border-[#E8DCD2] text-[#3D2314] text-xs font-medium hover:bg-[#F7E6E8] transition-colors cursor-pointer"
            >
              Back to Website
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#3D2314] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] shadow-[0_20px_50px_-15px_rgba(61,35,20,0.2)] p-7 sm:p-9 text-center space-y-5"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#F7E6E8] text-[#9B2335] mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3D2314]">Access Denied</h1>
            <p className="text-sm text-[#583521] leading-relaxed">
              Signed in as <span className="font-semibold text-[#3D2314]">{user.email}</span>. Only the authorized
              Sweet Cravings owner can access or modify the Master Admin Panel.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="w-full py-3 px-6 rounded-full bg-[#3D2314] text-[#FFFDF9] text-sm font-medium hover:bg-[#583521] transition-colors cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2.5 px-6 rounded-full bg-[#FAF6F0] border border-[#E8DCD2] text-[#3D2314] text-xs font-medium hover:bg-[#F7E6E8] transition-colors cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'cakes', label: 'Cakes Menu', icon: Cake },
    { id: 'theme', label: 'Theme & Colors', icon: Palette },
    { id: 'business', label: 'Hero & Contact', icon: Store },
    { id: 'about', label: 'Story & Promises', icon: FileText },
    { id: 'gallery', label: 'Gallery & Reviews', icon: ImageIcon },
  ];

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] text-sm text-[#3D2314] placeholder:text-[#8E7366] focus:outline-none focus:border-[#3D2314]';

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3D2314] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-[#FFFDF9] border-b border-[#E8DCD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setPreviewTheme(null);
                onExitAdmin();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#E8DCD2] text-xs font-medium text-[#3D2314] hover:bg-[#F7E6E8] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Live Site</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-xl font-semibold truncate">
                Master Admin · {configDraft.brandName}
              </h1>
              <p className="text-[11px] text-[#705446] truncate hidden sm:block">
                Owner Verified: {OWNER_EMAIL}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E8DCD2] text-xs font-medium text-[#583521] hover:bg-[#F7E6E8] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="lg:col-span-3 lg:sticky lg:top-22 space-y-4">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar bg-[#FFFDF9] border border-[#E8DCD2] rounded-2xl p-2"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3D2314] text-[#FFFDF9]'
                      : 'text-[#583521] hover:bg-[#F7E6E8]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {!hasCloudConfig && (
            <div className="rounded-2xl bg-[#F7E6E8] border border-[#E6C5CA] p-4 space-y-2.5">
              <p className="font-serif text-sm font-semibold text-[#3D2314]">First-Time Setup</p>
              <p className="text-xs text-[#583521] leading-relaxed">
                Save the default cakes, gallery, reviews, and colors into your cloud database with one click.
              </p>
              <button
                type="button"
                onClick={handleSeedCloud}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] disabled:opacity-60 cursor-pointer"
              >
                <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{saving ? 'Syncing...' : 'Sync Default Catalog to Cloud'}</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main Workspace Canvas */}
        <main className="lg:col-span-9 space-y-5">
          {cloudError && (
            <div
              role="alert"
              className="rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium border border-[#E6C5CA] bg-[#F7E6E8] text-[#3D2314] flex flex-wrap items-center justify-between gap-3"
            >
              <span>{cloudError}</span>
              <button
                type="button"
                onClick={() => void refreshAdminContent()}
                className="px-3.5 py-1.5 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] cursor-pointer shrink-0"
              >
                Retry Sync
              </button>
            </div>
          )}

          {statusBanner && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
                statusBanner.type === 'ok'
                  ? 'bg-[#FFFDF9] border-[#C68A3E] text-[#3D2314]'
                  : 'bg-[#F7E6E8] border-[#9B2335] text-[#9B2335]'
              }`}
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* TAB 1: CAKES MENU MANAGER */}
          {activeTab === 'cakes' && (
            <section className="space-y-4">
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold">Manage Cakes Menu</h2>
                  <p className="text-xs sm:text-sm text-[#705446]">
                    Upload new cake photos, edit prices, hide seasonal items, or add brand-new flavors ({allCakes.length}{' '}
                    total).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewCakeEditor}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs sm:text-sm font-medium hover:bg-[#583521] transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add New Cake</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allCakes.map((cake) => (
                  <div
                    key={cake.id}
                    className={`rounded-2xl bg-[#FFFDF9] border p-4 flex gap-3.5 transition-opacity ${
                      cake.active ? 'border-[#E8DCD2]' : 'border-[#E8DCD2] opacity-65'
                    }`}
                  >
                    <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#FAF6F0] shrink-0">
                      <CakeVisual image={cake.image} artVariant={cake.artVariant} alt={cake.name} />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-base font-semibold truncate">{cake.name}</h3>
                          <span className="text-sm font-semibold tabular-nums shrink-0">₹{cake.basePrice}</span>
                        </div>
                        <p className="text-[11px] text-[#705446] truncate">
                          {cake.categories.join(' · ')} {!cake.active && '· Hidden'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openExistingCakeEditor(cake)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleCakeActive(cake)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                        >
                          {cake.active ? (
                            <>
                              <EyeOff className="w-3 h-3" aria-hidden="true" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              <span>Show</span>
                            </>
                          )}
                        </button>
                        {confirmDeleteId === cake.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteCake(cake.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#9B2335] text-white text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(cake.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#9B2335] hover:bg-[#F7E6E8] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 2: THEME & LIVE COLOR STUDIO */}
          {activeTab === 'theme' && (
            <section className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 sm:p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE6DD] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold">Theme &amp; Website Colors</h2>
                  <p className="text-xs sm:text-sm text-[#705446]">
                    Pick any preset or customize individual colors. Changes preview across buttons, backgrounds, and text.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfigDraft((prev) => ({ ...prev, theme: DEFAULT_THEME }));
                      setPreviewTheme(DEFAULT_THEME);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF6F0] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Default</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveConfigDraft(configDraft)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{saving ? 'Saving...' : 'Publish Colors Live'}</span>
                  </button>
                </div>
              </div>

              {/* Quick Luxury Presets */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#583521] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>One-Click Bakery Palettes</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setConfigDraft((prev) => ({ ...prev, theme: preset.theme }));
                        setPreviewTheme(preset.theme);
                      }}
                      className="text-left p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] hover:border-[#3D2314] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <p className="font-serif text-sm font-semibold">{preset.name}</p>
                        <p className="text-[11px] text-[#705446]">{preset.description}</p>
                      </div>
                      <div className="flex items-center -space-x-1 shrink-0">
                        {[preset.theme.cream, preset.theme.blush, preset.theme.cocoa].map((hex, i) => (
                          <span
                            key={i}
                            className="w-6 h-6 rounded-full border border-white shadow-xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Color Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {THEME_COLOR_FIELDS.map((field) => (
                  <div
                    key={field.key}
                    className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <label htmlFor={`color-${field.key}`} className="block text-xs font-semibold text-[#3D2314]">
                        {field.label}
                      </label>
                      <p className="text-[11px] text-[#705446]">{field.hint}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        id={`color-${field.key}`}
                        type="color"
                        value={configDraft.theme[field.key]}
                        onChange={(e) => handleThemeFieldChange(field.key, e.target.value)}
                        className="w-9 h-9 rounded-lg border border-[#E8DCD2] cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        maxLength={7}
                        value={configDraft.theme[field.key]}
                        onChange={(e) => handleThemeFieldChange(field.key, e.target.value)}
                        className="w-20 px-2 py-1 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs font-mono uppercase text-[#3D2314]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: BUSINESS INFO, HERO & CONTACT */}
          {activeTab === 'business' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSaveConfigDraft(configDraft);
              }}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 sm:p-6 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE6DD] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold">Hero Banner, Contact &amp; Shop Details</h2>
                  <p className="text-xs sm:text-sm text-[#705446]">
                    Update your brand name, phone, WhatsApp number, opening hours, and hero showcase.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs sm:text-sm font-medium hover:bg-[#583521] disabled:opacity-60 cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Brand Name</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={configDraft.brandName}
                    onChange={(e) => setConfigDraft({ ...configDraft, brandName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Tagline</label>
                  <input
                    type="text"
                    maxLength={140}
                    value={configDraft.tagline}
                    onChange={(e) => setConfigDraft({ ...configDraft, tagline: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Display Phone Number</label>
                  <input
                    type="text"
                    maxLength={30}
                    value={configDraft.phone}
                    onChange={(e) => setConfigDraft({ ...configDraft, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">
                    WhatsApp Number (Digits with Country Code, e.g. 919395450827)
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={configDraft.whatsappNumber}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, whatsappNumber: e.target.value.replace(/\D/g, '') })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Contact Email</label>
                  <input
                    type="email"
                    maxLength={120}
                    value={configDraft.email}
                    onChange={(e) => setConfigDraft({ ...configDraft, email: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Opening Hours</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={configDraft.openingHours}
                    onChange={(e) => setConfigDraft({ ...configDraft, openingHours: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Full Location</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={configDraft.location}
                    onChange={(e) => setConfigDraft({ ...configDraft, location: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Established Year</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={configDraft.established}
                    onChange={(e) => setConfigDraft({ ...configDraft, established: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFE6DD] space-y-4">
                <h3 className="font-serif text-lg font-semibold">Hero Section Copy &amp; Photo</h3>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Hero Main Headline</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={configDraft.heroHeading}
                    onChange={(e) => setConfigDraft({ ...configDraft, heroHeading: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Hero Subheading</label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={configDraft.heroSubheading}
                    onChange={(e) => setConfigDraft({ ...configDraft, heroSubheading: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#583521] mb-1">Primary Button Text</label>
                    <input
                      type="text"
                      maxLength={50}
                      value={configDraft.heroCtaExplore}
                      onChange={(e) => setConfigDraft({ ...configDraft, heroCtaExplore: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#583521] mb-1">Secondary Button Text</label>
                    <input
                      type="text"
                      maxLength={50}
                      value={configDraft.heroCtaOrder}
                      onChange={(e) => setConfigDraft({ ...configDraft, heroCtaOrder: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <ImageFieldControl
                  label="Hero Showcase Image"
                  value={configDraft.heroImage}
                  onChange={(url) => setConfigDraft({ ...configDraft, heroImage: url })}
                />
              </div>
            </form>
          )}

          {/* TAB 4: ABOUT STORY & WHY CHOOSE US */}
          {activeTab === 'about' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSaveConfigDraft(configDraft);
              }}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 sm:p-6 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE6DD] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold">About Us &amp; Why Choose Us</h2>
                  <p className="text-xs sm:text-sm text-[#705446]">
                    Edit your bakery story and quality promise highlights.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs sm:text-sm font-medium hover:bg-[#583521] disabled:opacity-60 cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Story'}</span>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#583521] mb-1">Eyebrow Label</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={configDraft.aboutEyebrow}
                      onChange={(e) => setConfigDraft({ ...configDraft, aboutEyebrow: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#583521] mb-1">About Heading</label>
                    <input
                      type="text"
                      maxLength={160}
                      value={configDraft.aboutHeading}
                      onChange={(e) => setConfigDraft({ ...configDraft, aboutHeading: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Story Paragraph 1</label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={configDraft.aboutParagraph1}
                    onChange={(e) => setConfigDraft({ ...configDraft, aboutParagraph1: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#583521] mb-1">Story Paragraph 2</label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={configDraft.aboutParagraph2}
                    onChange={(e) => setConfigDraft({ ...configDraft, aboutParagraph2: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFE6DD] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold">Why Choose Us Highlights</h3>
                  {configDraft.whyItems.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfigDraft((prev) => ({
                          ...prev,
                          whyItems: [
                            ...prev.whyItems,
                            {
                              index: `0${prev.whyItems.length + 1}`,
                              title: 'New Quality Highlight',
                              detail: 'Freshly prepared for your celebration.',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Item</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {configDraft.whyItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            maxLength={10}
                            value={item.index}
                            onChange={(e) => {
                              const next = [...configDraft.whyItems];
                              next[idx] = { ...item, index: e.target.value };
                              setConfigDraft({ ...configDraft, whyItems: next });
                            }}
                            className="w-14 px-2 py-1 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs font-semibold text-center"
                          />
                          <input
                            type="text"
                            maxLength={80}
                            value={item.title}
                            onChange={(e) => {
                              const next = [...configDraft.whyItems];
                              next[idx] = { ...item, title: e.target.value };
                              setConfigDraft({ ...configDraft, whyItems: next });
                            }}
                            className="flex-1 px-3 py-1 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs sm:text-sm font-medium"
                          />
                        </div>
                        {configDraft.whyItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = configDraft.whyItems.filter((_, i) => i !== idx);
                              setConfigDraft({ ...configDraft, whyItems: next });
                            }}
                            className="text-xs text-[#9B2335] hover:underline px-2 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        maxLength={280}
                        value={item.detail}
                        onChange={(e) => {
                          const next = [...configDraft.whyItems];
                          next[idx] = { ...item, detail: e.target.value };
                          setConfigDraft({ ...configDraft, whyItems: next });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs text-[#583521]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* TAB 5: GALLERY & REVIEWS */}
          {activeTab === 'gallery' && (
            <section className="space-y-6">
              {/* Gallery Block */}
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold">Gallery Showcase</h2>
                    <p className="text-xs text-[#705446]">Add or update custom cake photos displayed in Gallery.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPhoto({
                        id: `gal-${Date.now()}`,
                        title: '',
                        occasion: 'Custom Celebration',
                        image: DEFAULT_SITE_CONFIG.heroImage,
                        caption: '',
                        linkedCakeId: allCakes[0]?.id || 'chocolate-truffle',
                        sortOrder: allGallery.length,
                        published: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Gallery Photo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allGallery.map((photo) => (
                    <div
                      key={photo.id}
                      className="rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={photo.image}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-[#705446] truncate">{photo.occasion}</p>
                          <h3 className="font-serif text-sm font-semibold truncate">{photo.title}</h3>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingPhoto({ ...photo })}
                            className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                          >
                            Edit
                          </button>
                          {confirmDeletePhotoId === photo.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                void deleteGalleryPhoto(photo.id)
                                  .then(() => {
                                    setConfirmDeletePhotoId(null);
                                    flashBanner('ok', 'Gallery photo removed.');
                                  })
                                  .catch((err) => {
                                    flashBanner(
                                      'err',
                                      err instanceof Error ? err.message : 'Failed to remove gallery photo.'
                                    );
                                  });
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#9B2335] text-white text-xs font-medium cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePhotoId(photo.id)}
                              className="px-2.5 py-1 rounded-lg text-xs text-[#9B2335] hover:bg-[#F7E6E8] cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews Block */}
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E8DCD2] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold">Customer Reviews</h2>
                    <p className="text-xs text-[#705446]">Manage testimonials displayed below the gallery.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingReview({
                        id: `rev-${Date.now()}`,
                        name: '',
                        role: 'Guwahati',
                        quote: '',
                        cakeOrdered: allCakes[0]?.name || 'Signature Cake',
                        rating: 5,
                        sortOrder: allReviews.length,
                        published: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Review</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {allReviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-[#C68A3E] fill-[#C68A3E]" />
                          ))}
                        </div>
                        <p className="font-serif text-sm text-[#3D2314]">&ldquo;{review.quote}&rdquo;</p>
                        <p className="text-xs font-semibold">
                          {review.name} <span className="font-normal text-[#705446]">· {review.cakeOrdered}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#E8DCD2]">
                        <button
                          type="button"
                          onClick={() => setEditingReview({ ...review })}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs font-medium hover:bg-[#F7E6E8] cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteReviewId === review.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteReview(review.id)
                                .then(() => {
                                  setConfirmDeleteReviewId(null);
                                  flashBanner('ok', 'Review deleted.');
                                })
                                .catch((err) => {
                                  flashBanner(
                                    'err',
                                    err instanceof Error ? err.message : 'Failed to delete review.'
                                  );
                                });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#9B2335] text-white text-xs font-medium cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteReviewId(review.id)}
                            className="px-2.5 py-1 rounded-lg text-xs text-[#9B2335] hover:bg-[#F7E6E8] cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* CAKE EDITOR MODAL */}
      {editingCake && (
        <div
          className="fixed inset-0 z-50 bg-[#3D2314]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingCake(null)}
        >
          <form
            onSubmit={handleSaveCake}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] shadow-2xl p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFE6DD] pb-3">
              <h3 className="font-serif text-xl font-semibold">
                {allCakes.some((c) => c.id === editingCake.id) ? `Edit ${editingCake.name}` : 'Add New Cake'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCake(null)}
                className="text-xs font-medium text-[#705446] hover:text-[#3D2314] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <ImageFieldControl
              label="Cake Photo"
              value={editingCake.image || ''}
              onChange={(url) => setEditingCake({ ...editingCake, image: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Cake Name *</label>
                <input
                  type="text"
                  maxLength={100}
                  value={editingCake.name}
                  onChange={(e) => setEditingCake({ ...editingCake, name: e.target.value })}
                  placeholder="Belgian Hazelnut Truffle"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Starting Price (₹) *</label>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={editingCake.basePrice}
                  onChange={(e) => setEditingCake({ ...editingCake, basePrice: Number(e.target.value) })}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#583521] mb-1.5">Categories</span>
              <div className="flex flex-wrap gap-2">
                {EDITABLE_CATEGORIES.map((cat) => {
                  const selected = editingCake.categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        const next = selected
                          ? editingCake.categories.filter((c) => c !== cat)
                          : [...editingCake.categories, cat];
                        setEditingCake({
                          ...editingCake,
                          categories: next.length > 0 ? next : [cat],
                        });
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                        selected
                          ? 'bg-[#3D2314] text-[#FFFDF9] border-[#3D2314]'
                          : 'bg-[#FAF6F0] text-[#583521] border-[#E8DCD2]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Short Label</label>
                <input
                  type="text"
                  maxLength={120}
                  value={editingCake.shortMeta}
                  onChange={(e) => setEditingCake({ ...editingCake, shortMeta: e.target.value })}
                  placeholder="Chocolate · Signature Best Seller"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Prep Time</label>
                <input
                  type="text"
                  maxLength={80}
                  value={editingCake.prepTime}
                  onChange={(e) => setEditingCake({ ...editingCake, prepTime: e.target.value })}
                  placeholder="Freshly prepared in 3 hrs"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Description *</label>
              <textarea
                rows={3}
                maxLength={500}
                value={editingCake.description}
                onChange={(e) => setEditingCake({ ...editingCake, description: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Ingredients (comma separated)</label>
                <input
                  type="text"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Fallback Art Style</label>
                <select
                  value={editingCake.artVariant}
                  onChange={(e) => setEditingCake({ ...editingCake, artVariant: e.target.value as CakeArtVariant })}
                  className={inputClass}
                >
                  {ART_VARIANTS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EFE6DD]">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingCake.active}
                  onChange={(e) => setEditingCake({ ...editingCake, active: e.target.checked })}
                />
                <span>Visible on Live Menu</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs sm:text-sm font-medium hover:bg-[#583521] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving Cake...' : 'Save Cake'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* GALLERY EDITOR MODAL */}
      {editingPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#3D2314]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingPhoto(null)}
        >
          <form
            onSubmit={handleSavePhoto}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] shadow-2xl p-6 space-y-4"
          >
            <h3 className="font-serif text-xl font-semibold">Edit Gallery Photo</h3>
            <ImageFieldControl
              label="Showcase Photo"
              value={editingPhoto.image}
              onChange={(url) => setEditingPhoto({ ...editingPhoto, image: url })}
            />
            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Title *</label>
              <input
                type="text"
                maxLength={100}
                value={editingPhoto.title}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Occasion</label>
              <input
                type="text"
                maxLength={100}
                value={editingPhoto.occasion}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, occasion: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Caption</label>
              <textarea
                rows={2}
                maxLength={300}
                value={editingPhoto.caption}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Linked Cake for &ldquo;Order This Style&rdquo;</label>
              <select
                value={editingPhoto.linkedCakeId}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, linkedCakeId: e.target.value })}
                className={inputClass}
              >
                {allCakes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="px-4 py-2 rounded-full border border-[#E8DCD2] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Photo'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REVIEW EDITOR MODAL */}
      {editingReview && (
        <div
          className="fixed inset-0 z-50 bg-[#3D2314]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingReview(null)}
        >
          <form
            onSubmit={handleSaveReview}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E8DCD2] shadow-2xl p-6 space-y-4"
          >
            <h3 className="font-serif text-xl font-semibold">Edit Customer Review</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Customer Name *</label>
                <input
                  type="text"
                  maxLength={80}
                  value={editingReview.name}
                  onChange={(e) => setEditingReview({ ...editingReview, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Star Rating</label>
                <select
                  value={editingReview.rating}
                  onChange={(e) => setEditingReview({ ...editingReview, rating: Number(e.target.value) })}
                  className={inputClass}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Cake Ordered</label>
                <input
                  type="text"
                  maxLength={100}
                  value={editingReview.cakeOrdered}
                  onChange={(e) => setEditingReview({ ...editingReview, cakeOrdered: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#583521] mb-1">Occasion / City</label>
                <input
                  type="text"
                  maxLength={100}
                  value={editingReview.role}
                  onChange={(e) => setEditingReview({ ...editingReview, role: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#583521] mb-1">Review Quote *</label>
              <textarea
                rows={3}
                maxLength={400}
                value={editingReview.quote}
                onChange={(e) => setEditingReview({ ...editingReview, quote: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingReview(null)}
                className="px-4 py-2 rounded-full border border-[#E8DCD2] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
