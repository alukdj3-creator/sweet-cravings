import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutAndWhySection } from './components/AboutAndWhySection';
import { AdminPanel } from './components/AdminPanel';
import { CakeMenuSection } from './components/CakeMenuSection';
import { CartDrawer } from './components/CartDrawer';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GalleryAndReviewsSection } from './components/GalleryAndReviewsSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { CakeItem } from './data/cakes';
import { CartItem, getCakeSizeOptions } from './types/cart';

const CART_STORAGE_KEY = 'sweet-cravings-cart-v1';

function StorefrontAndAdmin() {
  const { siteConfig } = useSiteContent();
  const [isAdminView, setIsAdminView] = useState<boolean>(() => window.location.hash === '#admin');

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCake, setSelectedCake] = useState<CakeItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      setIsAdminView(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const openAdmin = () => {
    window.location.hash = '#admin';
    setIsAdminView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setIsAdminView(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  };

  const addItemToCart = ({
    cake,
    weightLabel,
    unitPrice,
    dietary,
    inscription,
    quantity,
  }: {
    cake: CakeItem;
    weightLabel: string;
    unitPrice: number;
    dietary: 'Classic' | 'Eggless';
    inscription: string;
    quantity: number;
  }) => {
    const key = `${cake.id}__${weightLabel}__${dietary}__${inscription}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          cakeId: cake.id,
          name: cake.name,
          image: cake.image,
          artVariant: cake.artVariant,
          weightLabel,
          dietary,
          inscription,
          unitPrice,
          quantity,
        },
      ];
    });
    showToast(`Added ${cake.name} (${weightLabel}) to your bag`);
  };

  const handleQuickAdd = (cake: CakeItem) => {
    const defaultSize = getCakeSizeOptions(cake.id, cake.basePrice)[0];
    addItemToCart({
      cake,
      weightLabel: defaultSize.label,
      unitPrice: defaultSize.price,
      dietary: 'Eggless',
      inscription: '',
      quantity: 1,
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderNowFromHero = () => {
    if (cartItems.length > 0) {
      setIsCartOpen(true);
      return;
    }
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isAdminView) {
    return <AdminPanel onExitAdmin={exitAdmin} />;
  }

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const floatingWhatsAppUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${siteConfig.brandName}! I would like to order a handcrafted cake.`
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-cocoa">
      <Header cartCount={totalCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1">
        <HeroSection onOrderNow={handleOrderNowFromHero} />
        <CakeMenuSection onSelectCake={setSelectedCake} onQuickAdd={handleQuickAdd} />
        <AboutAndWhySection />
        <GalleryAndReviewsSection onSelectCake={setSelectedCake} />
        <ContactSection />
      </main>

      <Footer onOpenAdmin={openAdmin} />

      {/* Product Details Popup */}
      <ProductDetailModal
        cake={selectedCake}
        onClose={() => setSelectedCake(null)}
        onAddToCart={addItemToCart}
      />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Add-to-Cart Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-4 sm:left-6 z-40 flex items-center gap-3 px-4 py-3 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm shadow-lg"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="underline underline-offset-4 font-medium text-blush hover:text-cream-card whitespace-nowrap cursor-pointer"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact WhatsApp Order Button */}
      <motion.a
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.94 }}
        href={floatingWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order via WhatsApp"
        title="Order via WhatsApp"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-6 z-40 inline-flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full bg-cocoa text-cream-card border border-hairline/30 shadow-[0_12px_28px_-6px_rgba(61,35,20,0.45)] hover:bg-cocoa-hover transition-colors text-xs font-medium"
      >
        <MessageCircle className="w-4 h-4 text-blush" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp Order</span>
      </motion.a>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteContentProvider>
        <MotionConfig reducedMotion="user">
          <StorefrontAndAdmin />
        </MotionConfig>
      </SiteContentProvider>
    </ErrorBoundary>
  );
}
