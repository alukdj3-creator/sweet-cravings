import { AnimatePresence, motion } from 'motion/react';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#menu', label: 'Our Menu' },
  { href: '#about', label: 'About Us' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const { siteConfig } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-cocoa whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa"
          >
            {siteConfig.brandName}
          </a>

          {/* Zone 2: 5 Concise Single-line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-cocoa-hover"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((link) => (
              <motion.a
                key={link.href}
                whileTap={{ scale: 0.94 }}
                href={link.href}
                className="hover:text-cocoa transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-cocoa hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa"
              >
                {link.label}
              </motion.a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Side Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="tabular-nums">({cartCount})</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline text-cocoa hover:bg-blush transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Side-Scrolling / Slide-Over Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden flex justify-end bg-cocoa/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              aria-label="Mobile Navigation"
              className="w-[80vw] max-w-xs h-full bg-cream-card shadow-2xl border-l border-hairline flex flex-col justify-between p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-hairline">
                  <span className="font-serif text-xl font-semibold text-cocoa">
                    {siteConfig.brandName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-9 h-9 rounded-full border border-hairline flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-2">
                  {NAV_LINKS.map((link, idx) => (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + idx * 0.04, duration: 0.25 }}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-3 px-3 rounded-xl text-base font-medium text-cocoa hover:bg-blush transition-colors"
                    >
                      {link.label}
                    </motion.a>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-hairline space-y-3">
                <p className="text-xs text-cocoa-muted">
                  {siteConfig.location} · {siteConfig.openingHours}
                </p>
                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
                    `Hello ${siteConfig.brandName}! I would like to order a cake.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-cocoa text-cream-card text-xs font-medium hover:bg-cocoa-hover transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp · {siteConfig.phone}</span>
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
