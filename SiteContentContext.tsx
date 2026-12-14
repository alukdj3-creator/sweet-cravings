import {
  User,
  browserPopupRedirectResolver,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  BUSINESS_INFO,
  CAKES,
  CakeItem,
  GALLERY_PHOTOS,
  GalleryPhoto,
  REVIEWS,
  ReviewItem,
  WHY_CHOOSE_US,
} from '../data/cakes';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  formatAuthError,
  googleProvider,
  handleFirestoreError,
  isOfflineFirestoreError,
} from '../lib/firebase';

export interface ThemeColors {
  cream: string;
  creamCard: string;
  blush: string;
  blushDeep: string;
  cocoa: string;
  cocoaHover: string;
  cocoaMuted: string;
  hairline: string;
}

export interface WhyChooseUsItem {
  index: string;
  title: string;
  detail: string;
}

export interface SiteConfigData {
  brandName: string;
  tagline: string;
  businessType: string;
  location: string;
  shortLocation: string;
  established: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
  heroHeading: string;
  heroSubheading: string;
  heroCtaExplore: string;
  heroCtaOrder: string;
  heroImage: string;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  whyHeading: string;
  whyItems: WhyChooseUsItem[];
  theme: ThemeColors;
}

export interface ManagedCakeItem extends CakeItem {
  sortOrder: number;
  active: boolean;
}

export interface ManagedGalleryPhoto extends GalleryPhoto {
  sortOrder: number;
  published: boolean;
}

export interface ManagedReviewItem extends ReviewItem {
  sortOrder: number;
  published: boolean;
}

export const DEFAULT_THEME: ThemeColors = {
  cream: '#FAF6F0',
  creamCard: '#FFFDF9',
  blush: '#F7E6E8',
  blushDeep: '#EED1D6',
  cocoa: '#3D2314',
  cocoaHover: '#583521',
  cocoaMuted: '#705446',
  hairline: '#E8DCD2',
};

export const THEME_PRESETS: { name: string; description: string; theme: ThemeColors }[] = [
  {
    name: 'Luxury Cream & Cocoa',
    description: 'Original Sweet Cravings patisserie palette',
    theme: DEFAULT_THEME,
  },
  {
    name: 'Rosewood & Champagne',
    description: 'Warm champagne ivory with dusty rose highlights',
    theme: {
      cream: '#FBF5F2',
      creamCard: '#FFFFFF',
      blush: '#F3D8DE',
      blushDeep: '#E3B9C3',
      cocoa: '#4B1F2B',
      cocoaHover: '#6B2F40',
      cocoaMuted: '#7E5460',
      hairline: '#EBD6DB',
    },
  },
  {
    name: 'Pistachio & Dark Espresso',
    description: 'Botanical sage cream with rich espresso accents',
    theme: {
      cream: '#F5F7F2',
      creamCard: '#FCFDFB',
      blush: '#E1EBDD',
      blushDeep: '#C9DBC3',
      cocoa: '#243025',
      cocoaHover: '#364738',
      cocoaMuted: '#566958',
      hairline: '#D9E2D5',
    },
  },
  {
    name: 'Saffron Honey & Mahogany',
    description: 'Golden bakery warmth with deep mahogany ink',
    theme: {
      cream: '#FBF6EC',
      creamCard: '#FFFEFA',
      blush: '#F9E6C8',
      blushDeep: '#EFD1A3',
      cocoa: '#442412',
      cocoaHover: '#66381D',
      cocoaMuted: '#7B5740',
      hairline: '#EBDCCB',
    },
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  brandName: BUSINESS_INFO.brandName,
  tagline: BUSINESS_INFO.tagline,
  businessType: BUSINESS_INFO.businessType,
  location: BUSINESS_INFO.location,
  shortLocation: BUSINESS_INFO.shortLocation,
  established: BUSINESS_INFO.established,
  phone: BUSINESS_INFO.phone,
  whatsappNumber: BUSINESS_INFO.whatsappNumber,
  email: BUSINESS_INFO.email,
  openingHours: BUSINESS_INFO.openingHours,
  heroHeading: 'Happiness Is Homemade, One Cake at a Time.',
  heroSubheading:
    'Discover delicious handcrafted cakes made with premium ingredients, fresh cream, and lots of love. Make every celebration unforgettable with Sweet Cravings.',
  heroCtaExplore: 'Explore Our Cakes',
  heroCtaOrder: 'Order Now',
  heroImage: BUSINESS_INFO.heroImage,
  aboutEyebrow: 'About Sweet Cravings · Est. 2021',
  aboutHeading: 'A Little Story Behind Every Cake',
  aboutParagraph1:
    'At Sweet Cravings, we believe every celebration deserves something special. Our cakes are freshly prepared using carefully selected ingredients and creative designs.',
  aboutParagraph2:
    'From simple birthday surprises to luxurious wedding cakes, we bring sweetness to every special moment.',
  whyHeading: 'Why Choose Us?',
  whyItems: WHY_CHOOSE_US,
  theme: DEFAULT_THEME,
};

export const DEFAULT_MANAGED_CAKES: ManagedCakeItem[] = CAKES.map((cake, idx) => ({
  ...cake,
  sortOrder: idx,
  active: true,
}));

export const DEFAULT_MANAGED_GALLERY: ManagedGalleryPhoto[] = GALLERY_PHOTOS.map((photo, idx) => ({
  ...photo,
  sortOrder: idx,
  published: true,
}));

export const DEFAULT_MANAGED_REVIEWS: ManagedReviewItem[] = REVIEWS.map((review, idx) => ({
  ...review,
  sortOrder: idx,
  published: true,
}));

function isValidHex(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

function clampString(val: string, max: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function applyThemeToCssVariables(theme: ThemeColors) {
  const root = document.documentElement;
  root.style.setProperty('--sc-cream', theme.cream);
  root.style.setProperty('--sc-cream-card', theme.creamCard);
  root.style.setProperty('--sc-blush', theme.blush);
  root.style.setProperty('--sc-blush-deep', theme.blushDeep);
  root.style.setProperty('--sc-cocoa', theme.cocoa);
  root.style.setProperty('--sc-cocoa-hover', theme.cocoaHover);
  root.style.setProperty('--sc-cocoa-muted', theme.cocoaMuted);
  root.style.setProperty('--sc-hairline', theme.hairline);
}

interface SiteContentContextValue {
  siteConfig: SiteConfigData;
  cakes: ManagedCakeItem[];
  allCakes: ManagedCakeItem[];
  gallery: ManagedGalleryPhoto[];
  allGallery: ManagedGalleryPhoto[];
  reviews: ManagedReviewItem[];
  allReviews: ManagedReviewItem[];
  hasCloudConfig: boolean;
  isLoadingCloud: boolean;
  cloudError: string | null;
  authReady: boolean;
  isSigningIn: boolean;
  user: User | null;
  isOwner: boolean;
  previewTheme: ThemeColors | null;
  setPreviewTheme: (theme: ThemeColors | null) => void;
  signInAsOwner: () => Promise<void>;
  signOutOwner: () => Promise<void>;
  refreshPublicContent: () => Promise<void>;
  refreshAdminContent: () => Promise<void>;
  seedDefaultsToCloud: () => Promise<void>;
  saveSiteConfig: (next: SiteConfigData) => Promise<void>;
  saveCake: (cake: ManagedCakeItem) => Promise<void>;
  deleteCake: (cakeId: string) => Promise<void>;
  saveGalleryPhoto: (photo: ManagedGalleryPhoto) => Promise<void>;
  deleteGalleryPhoto: (photoId: string) => Promise<void>;
  saveReview: (review: ManagedReviewItem) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [allCakes, setAllCakes] = useState<ManagedCakeItem[]>(DEFAULT_MANAGED_CAKES);
  const [allGallery, setAllGallery] = useState<ManagedGalleryPhoto[]>(DEFAULT_MANAGED_GALLERY);
  const [allReviews, setAllReviews] = useState<ManagedReviewItem[]>(DEFAULT_MANAGED_REVIEWS);
  const [hasCloudConfig, setHasCloudConfig] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [previewTheme, setPreviewTheme] = useState<ThemeColors | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const signInPromiseRef = useRef<Promise<void> | null>(null);

  const isOwner = Boolean(user && user.emailVerified && user.email === OWNER_EMAIL);

  useEffect(() => {
    const activeTheme = previewTheme || siteConfig.theme;
    applyThemeToCssVariables(activeTheme);
  }, [siteConfig.theme, previewTheme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified && nextUser.email === OWNER_EMAIL) {
        try {
          await setDoc(
            doc(db, 'admins', nextUser.uid),
            {
              email: OWNER_EMAIL,
              role: 'owner',
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch {
          // Non-blocking admin record sync
        }
      }
    });
    return unsub;
  }, []);

  const refreshPublicContent = useCallback(async () => {
    setIsLoadingCloud(true);
    try {
      const configSnap = await getDoc(doc(db, 'siteConfig', 'main'));
      if (configSnap.exists()) {
        const raw = configSnap.data() as Partial<SiteConfigData>;
        const mergedTheme: ThemeColors = {
          cream: isValidHex(raw.theme?.cream) ? raw.theme.cream : DEFAULT_THEME.cream,
          creamCard: isValidHex(raw.theme?.creamCard) ? raw.theme.creamCard : DEFAULT_THEME.creamCard,
          blush: isValidHex(raw.theme?.blush) ? raw.theme.blush : DEFAULT_THEME.blush,
          blushDeep: isValidHex(raw.theme?.blushDeep) ? raw.theme.blushDeep : DEFAULT_THEME.blushDeep,
          cocoa: isValidHex(raw.theme?.cocoa) ? raw.theme.cocoa : DEFAULT_THEME.cocoa,
          cocoaHover: isValidHex(raw.theme?.cocoaHover) ? raw.theme.cocoaHover : DEFAULT_THEME.cocoaHover,
          cocoaMuted: isValidHex(raw.theme?.cocoaMuted) ? raw.theme.cocoaMuted : DEFAULT_THEME.cocoaMuted,
          hairline: isValidHex(raw.theme?.hairline) ? raw.theme.hairline : DEFAULT_THEME.hairline,
        };
        setSiteConfig({
          ...DEFAULT_SITE_CONFIG,
          ...raw,
          whyItems: Array.isArray(raw.whyItems) && raw.whyItems.length > 0 ? raw.whyItems : WHY_CHOOSE_US,
          theme: mergedTheme,
        });
        setHasCloudConfig(true);
      }

      const [cakesSnap, gallerySnap, reviewsSnap] = await Promise.all([
        getDocs(query(collection(db, 'cakes'), where('active', '==', true), limit(60))),
        getDocs(query(collection(db, 'gallery'), where('published', '==', true), limit(40))),
        getDocs(query(collection(db, 'reviews'), where('published', '==', true), limit(30))),
      ]);

      if (!cakesSnap.empty) {
        const loadedCakes = cakesSnap.docs
          .map((d) => ({ ...(d.data() as Omit<ManagedCakeItem, 'id'>), id: d.id }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setAllCakes(loadedCakes);
      }

      if (!gallerySnap.empty) {
        const loadedGallery = gallerySnap.docs
          .map((d) => ({ ...(d.data() as Omit<ManagedGalleryPhoto, 'id'>), id: d.id }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setAllGallery(loadedGallery);
      }

      if (!reviewsSnap.empty) {
        const loadedReviews = reviewsSnap.docs
          .map((d) => ({ ...(d.data() as Omit<ManagedReviewItem, 'id'>), id: d.id }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setAllReviews(loadedReviews);
      }
      setCloudError(null);
    } catch (error) {
      if (isOfflineFirestoreError(error)) {
        setCloudError('Offline mode: showing built-in menu until Cloud Firestore reconnects.');
      } else {
        console.warn('Public content sync notice:', error);
      }
    } finally {
      setIsLoadingCloud(false);
    }
  }, []);

  const refreshAdminContent = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.email !== OWNER_EMAIL || !auth.currentUser.emailVerified) {
      return;
    }
    try {
      const [configSnap, cakesSnap, gallerySnap, reviewsSnap] = await Promise.all([
        getDoc(doc(db, 'siteConfig', 'main')),
        getDocs(query(collection(db, 'cakes'), limit(100))),
        getDocs(query(collection(db, 'gallery'), limit(60))),
        getDocs(query(collection(db, 'reviews'), limit(50))),
      ]);

      if (configSnap.exists()) {
        const raw = configSnap.data() as Partial<SiteConfigData>;
        setSiteConfig((prev) => ({
          ...prev,
          ...raw,
          theme: { ...DEFAULT_THEME, ...(raw.theme || {}) },
        }));
        setHasCloudConfig(true);
      }
      if (!cakesSnap.empty) {
        setAllCakes(
          cakesSnap.docs
            .map((d) => ({ ...(d.data() as Omit<ManagedCakeItem, 'id'>), id: d.id }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        );
      }
      if (!gallerySnap.empty) {
        setAllGallery(
          gallerySnap.docs
            .map((d) => ({ ...(d.data() as Omit<ManagedGalleryPhoto, 'id'>), id: d.id }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        );
      }
      if (!reviewsSnap.empty) {
        setAllReviews(
          reviewsSnap.docs
            .map((d) => ({ ...(d.data() as Omit<ManagedReviewItem, 'id'>), id: d.id }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        );
      }
      setCloudError(null);
    } catch (error) {
      if (isOfflineFirestoreError(error)) {
        setCloudError('Could not reach Cloud Firestore right now. Check your internet connection and tap Retry.');
        return;
      }
      handleFirestoreError(error, OperationType.LIST, 'admin-sync');
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  useEffect(() => {
    if (authReady && isOwner) {
      void refreshAdminContent().catch((err) => {
        setCloudError(err instanceof Error ? err.message : 'Unable to sync admin data from Cloud Firestore.');
      });
    }
  }, [authReady, isOwner, refreshAdminContent]);

  const assertOwnerUid = (): string => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified || current.email !== OWNER_EMAIL) {
      throw new Error('Unauthorized: Only the Sweet Cravings owner account can make changes.');
    }
    return current.uid;
  };

  const signInAsOwner = async () => {
    if (signInPromiseRef.current) {
      return signInPromiseRef.current;
    }

    const run = (async () => {
      setIsSigningIn(true);
      let caughtPopupAssertion = false;

      const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
        const msg = event.reason instanceof Error ? event.reason.message : String(event.reason ?? '');
        if (msg.includes('Pending promise was never set')) {
          event.preventDefault();
          caughtPopupAssertion = true;
        }
      };

      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      try {
        await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
      } catch (err) {
        // Wait briefly in case onAuthStateChanged completed concurrently with popup close
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        if (auth.currentUser) {
          return;
        }
        throw new Error(formatAuthError(err));
      } finally {
        window.setTimeout(() => {
          window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        }, 2500);
        setIsSigningIn(false);
        signInPromiseRef.current = null;
      }

      if (caughtPopupAssertion && !auth.currentUser) {
        throw new Error(formatAuthError('Pending promise was never set'));
      }
    })();

    signInPromiseRef.current = run;
    return run;
  };

  const signOutOwner = async () => {
    setPreviewTheme(null);
    await signOut(auth);
  };

  const buildSanitizedSiteConfigPayload = (next: SiteConfigData, uid: string) => ({
    brandName: clampString(next.brandName, 80, 'Sweet Cravings'),
    tagline: clampString(next.tagline, 140, 'Every Slice Tells a Sweet Story.'),
    businessType: clampString(next.businessType, 100, 'Premium Cake & Bakery Shop'),
    location: clampString(next.location, 120, 'Guwahati, Assam, India'),
    shortLocation: clampString(next.shortLocation, 80, 'Guwahati, Assam'),
    established: clampString(next.established, 10, '2021'),
    phone: clampString(next.phone, 30, '+91 93954 50827'),
    whatsappNumber: (next.whatsappNumber.replace(/\D/g, '') || '919395450827').slice(0, 20),
    email: clampString(next.email, 120, 'hello@sweetcravings.in'),
    openingHours: clampString(next.openingHours, 60, '10:00 AM – 10:00 PM'),
    heroHeading: clampString(next.heroHeading, 160, 'Happiness Is Homemade, One Cake at a Time.'),
    heroSubheading: clampString(next.heroSubheading, 400, DEFAULT_SITE_CONFIG.heroSubheading),
    heroCtaExplore: clampString(next.heroCtaExplore, 50, 'Explore Our Cakes'),
    heroCtaOrder: clampString(next.heroCtaOrder, 50, 'Order Now'),
    heroImage: clampString(next.heroImage, 160000, BUSINESS_INFO.heroImage),
    aboutEyebrow: clampString(next.aboutEyebrow, 100, DEFAULT_SITE_CONFIG.aboutEyebrow),
    aboutHeading: clampString(next.aboutHeading, 160, DEFAULT_SITE_CONFIG.aboutHeading),
    aboutParagraph1: clampString(next.aboutParagraph1, 600, DEFAULT_SITE_CONFIG.aboutParagraph1),
    aboutParagraph2: clampString(next.aboutParagraph2, 600, DEFAULT_SITE_CONFIG.aboutParagraph2),
    whyHeading: clampString(next.whyHeading, 100, 'Why Choose Us?'),
    whyItems: (next.whyItems.length > 0 ? next.whyItems : WHY_CHOOSE_US).slice(0, 8).map((item, idx) => ({
      index: clampString(item.index || `0${idx + 1}`, 10, `0${idx + 1}`),
      title: clampString(item.title, 80, 'Quality Promise'),
      detail: clampString(item.detail, 280, 'Freshly baked daily.'),
    })),
    theme: {
      cream: isValidHex(next.theme.cream) ? next.theme.cream : DEFAULT_THEME.cream,
      creamCard: isValidHex(next.theme.creamCard) ? next.theme.creamCard : DEFAULT_THEME.creamCard,
      blush: isValidHex(next.theme.blush) ? next.theme.blush : DEFAULT_THEME.blush,
      blushDeep: isValidHex(next.theme.blushDeep) ? next.theme.blushDeep : DEFAULT_THEME.blushDeep,
      cocoa: isValidHex(next.theme.cocoa) ? next.theme.cocoa : DEFAULT_THEME.cocoa,
      cocoaHover: isValidHex(next.theme.cocoaHover) ? next.theme.cocoaHover : DEFAULT_THEME.cocoaHover,
      cocoaMuted: isValidHex(next.theme.cocoaMuted) ? next.theme.cocoaMuted : DEFAULT_THEME.cocoaMuted,
      hairline: isValidHex(next.theme.hairline) ? next.theme.hairline : DEFAULT_THEME.hairline,
    },
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  const buildSanitizedCakePayload = (cake: ManagedCakeItem, uid: string) => ({
    name: clampString(cake.name, 100, 'Custom Cake'),
    basePrice: Math.max(1, Math.min(100000, Math.round(Number(cake.basePrice) || 499))),
    categories: (cake.categories.length > 0 ? cake.categories : ['Birthday Cakes'])
      .slice(0, 6)
      .map((c) => clampString(c, 40, 'Birthday Cakes')),
    shortMeta: clampString(cake.shortMeta, 120, 'Handcrafted Cake'),
    description: clampString(cake.description, 500, 'Freshly prepared celebration cake.'),
    ingredients: (cake.ingredients.length > 0 ? cake.ingredients : ['Fresh Cream'])
      .slice(0, 12)
      .map((ing) => clampString(ing, 80, 'Fresh Cream')),
    servings: clampString(cake.servings, 80, '500g (4–6 slices)'),
    prepTime: clampString(cake.prepTime, 80, 'Freshly prepared in 3 hrs'),
    egglessAvailable: Boolean(cake.egglessAvailable),
    image: (cake.image ?? '').slice(0, 160000),
    artVariant: clampString(cake.artVariant, 40, 'chocolate-truffle'),
    featuredTag: clampString(cake.featuredTag || '', 50, ''),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(cake.sortOrder) || 0))),
    active: Boolean(cake.active),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  const buildSanitizedGalleryPayload = (photo: ManagedGalleryPhoto, uid: string) => ({
    title: clampString(photo.title, 100, 'Celebration Cake'),
    occasion: clampString(photo.occasion, 100, 'Custom Order'),
    image: clampString(photo.image, 160000, BUSINESS_INFO.heroImage),
    caption: clampString(photo.caption, 300, 'Handcrafted fresh cream celebration cake.'),
    linkedCakeId: sanitizeId(photo.linkedCakeId || 'chocolate-truffle'),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(photo.sortOrder) || 0))),
    published: Boolean(photo.published),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  const buildSanitizedReviewPayload = (review: ManagedReviewItem, uid: string) => ({
    name: clampString(review.name, 80, 'Happy Customer'),
    role: clampString(review.role, 100, 'Guwahati'),
    quote: clampString(review.quote, 400, 'Delicious cake!'),
    cakeOrdered: clampString(review.cakeOrdered, 100, 'Signature Cake'),
    rating: Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5))),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(review.sortOrder) || 0))),
    published: Boolean(review.published),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  const saveSiteConfig = async (next: SiteConfigData) => {
    const uid = assertOwnerUid();
    const path = 'siteConfig/main';
    try {
      const payload = buildSanitizedSiteConfigPayload(next, uid);
      await setDoc(doc(db, 'siteConfig', 'main'), payload);
      setSiteConfig({
        ...next,
        whatsappNumber: payload.whatsappNumber,
        theme: payload.theme,
      });
      setPreviewTheme(null);
      setHasCloudConfig(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveCake = async (cake: ManagedCakeItem) => {
    const uid = assertOwnerUid();
    const id = sanitizeId(cake.id || cake.name);
    const path = `cakes/${id}`;
    try {
      const payload = buildSanitizedCakePayload({ ...cake, id }, uid);
      await setDoc(doc(db, 'cakes', id), payload);
      const savedItem: ManagedCakeItem = {
        ...cake,
        id,
        basePrice: payload.basePrice,
        image: payload.image,
      };
      setAllCakes((prev) => {
        const exists = prev.some((c) => c.id === id);
        const updated = exists ? prev.map((c) => (c.id === id ? savedItem : c)) : [...prev, savedItem];
        return updated.sort((a, b) => a.sortOrder - b.sortOrder);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteCake = async (cakeId: string) => {
    assertOwnerUid();
    const id = sanitizeId(cakeId);
    const path = `cakes/${id}`;
    try {
      await deleteDoc(doc(db, 'cakes', id));
      setAllCakes((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveGalleryPhoto = async (photo: ManagedGalleryPhoto) => {
    const uid = assertOwnerUid();
    const id = sanitizeId(photo.id || photo.title);
    const path = `gallery/${id}`;
    try {
      const payload = buildSanitizedGalleryPayload({ ...photo, id }, uid);
      await setDoc(doc(db, 'gallery', id), payload);
      const savedItem: ManagedGalleryPhoto = { ...photo, id };
      setAllGallery((prev) => {
        const exists = prev.some((g) => g.id === id);
        const updated = exists ? prev.map((g) => (g.id === id ? savedItem : g)) : [...prev, savedItem];
        return updated.sort((a, b) => a.sortOrder - b.sortOrder);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteGalleryPhoto = async (photoId: string) => {
    assertOwnerUid();
    const id = sanitizeId(photoId);
    const path = `gallery/${id}`;
    try {
      await deleteDoc(doc(db, 'gallery', id));
      setAllGallery((prev) => prev.filter((g) => g.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveReview = async (review: ManagedReviewItem) => {
    const uid = assertOwnerUid();
    const id = sanitizeId(review.id || review.name);
    const path = `reviews/${id}`;
    try {
      const payload = buildSanitizedReviewPayload({ ...review, id }, uid);
      await setDoc(doc(db, 'reviews', id), payload);
      const savedItem: ManagedReviewItem = { ...review, id };
      setAllReviews((prev) => {
        const exists = prev.some((r) => r.id === id);
        const updated = exists ? prev.map((r) => (r.id === id ? savedItem : r)) : [...prev, savedItem];
        return updated.sort((a, b) => a.sortOrder - b.sortOrder);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteReview = async (reviewId: string) => {
    assertOwnerUid();
    const id = sanitizeId(reviewId);
    const path = `reviews/${id}`;
    try {
      await deleteDoc(doc(db, 'reviews', id));
      setAllReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const seedDefaultsToCloud = async () => {
    const uid = assertOwnerUid();
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'siteConfig', 'main'), buildSanitizedSiteConfigPayload(siteConfig, uid));
      allCakes.forEach((cake, idx) => {
        const id = sanitizeId(cake.id);
        batch.set(doc(db, 'cakes', id), buildSanitizedCakePayload({ ...cake, id, sortOrder: idx }, uid));
      });
      allGallery.forEach((photo, idx) => {
        const id = sanitizeId(photo.id);
        batch.set(doc(db, 'gallery', id), buildSanitizedGalleryPayload({ ...photo, id, sortOrder: idx }, uid));
      });
      allReviews.forEach((review, idx) => {
        const id = sanitizeId(review.id);
        batch.set(doc(db, 'reviews', id), buildSanitizedReviewPayload({ ...review, id, sortOrder: idx }, uid));
      });
      await batch.commit();
      setHasCloudConfig(true);
      await refreshAdminContent();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed-cloud');
    }
  };

  const cakes = allCakes.filter((c) => c.active !== false);
  const gallery = allGallery.filter((g) => g.published !== false);
  const reviews = allReviews.filter((r) => r.published !== false);

  return (
    <SiteContentContext.Provider
      value={{
        siteConfig,
        cakes,
        allCakes,
        gallery,
        allGallery,
        reviews,
        allReviews,
        hasCloudConfig,
        isLoadingCloud,
        cloudError,
        authReady,
        isSigningIn,
        user,
        isOwner,
        previewTheme,
        setPreviewTheme,
        signInAsOwner,
        signOutOwner,
        refreshPublicContent,
        refreshAdminContent,
        seedDefaultsToCloud,
        saveSiteConfig,
        saveCake,
        deleteCake,
        saveGalleryPhoto,
        deleteGalleryPhoto,
        saveReview,
        deleteReview,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
