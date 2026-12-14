import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { CATEGORY_FILTERS, CakeCategory, CakeItem } from '../data/cakes';
import { CakeVisual } from './CakeVisual';
import { CAKE_ITEMS_FALLBACK } from './menuHelpers';

interface CakeMenuSectionProps {
  onSelectCake: (cake: CakeItem) => void;
  onQuickAdd: (cake: CakeItem) => void;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function CakeMenuSection({ onSelectCake, onQuickAdd }: CakeMenuSectionProps) {
  const { cakes, siteConfig } = useSiteContent();
  const [selectedCategory, setSelectedCategory] = useState<CakeCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const filteredCakes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cakes.filter((cake) => {
      const matchesCategory =
        selectedCategory === 'All' || cake.categories.includes(selectedCategory);
      const matchesQuery =
        query === '' ||
        cake.name.toLowerCase().includes(query) ||
        cake.description.toLowerCase().includes(query) ||
        cake.shortMeta.toLowerCase().includes(query) ||
        cake.categories.some((c) => c.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [cakes, selectedCategory, searchQuery]);

  const handleQuickAdd = (cake: CakeItem) => {
    onQuickAdd(cake);
    setRecentlyAddedId(cake.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === cake.id ? null : current));
    }, 1200);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.72);
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  return (
    <section id="menu" className="py-10 sm:py-20 px-4 sm:px-6 border-t border-hairline overflow-x-clip">
      <div className="max-w-6xl mx-auto">
        {/* Section Header + Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_LUXURY }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-8"
        >
          <div>
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-1.5">
              Handcrafted Daily in {siteConfig.shortLocation}
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-cocoa">
              Our Cake Menu
            </h2>
          </div>

          {/* Search Cakes Input */}
          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-cocoa-muted absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes, flavors, occasions..."
              aria-label="Search cakes"
              className="w-full pl-10 sm:pl-11 pr-9 py-2 sm:py-2.5 rounded-full bg-cream-card shadow-[0_8px_22px_-6px_rgba(61,35,20,0.14)] border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa transition-colors"
            />
            {searchQuery && (
              <motion.button
                whileTap={{ scale: 0.85 }}
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-cocoa-muted hover:text-cocoa cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Interactive Category Filters */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.48, delay: 0.05, ease: EASE_LUXURY }}
          className="flex items-center justify-between gap-3 mb-5 sm:mb-8"
        >
          <div
            role="tablist"
            aria-label="Cake categories"
            className="flex items-center gap-2 overflow-x-auto py-2 px-1 -mx-1 no-scrollbar"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa ${
                    isActive
                      ? 'bg-cocoa text-cream-card shadow-[0_8px_18px_-5px_rgba(61,35,20,0.42)] -translate-y-0.5'
                      : 'bg-cream-card text-cocoa-hover shadow-[0_5px_12px_-4px_rgba(61,35,20,0.12)] hover:bg-blush'
                  }`}
                >
                  {cat.label}
                </motion.button>
              );
            })}
          </div>

          {/* Mobile Horizontal Carousel Controls */}
          {filteredCakes.length > 1 && (
            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll cakes left"
                className="w-8 h-8 rounded-full bg-cream-card shadow-[0_6px_16px_-4px_rgba(61,35,20,0.2)] flex items-center justify-center text-cocoa cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll cakes right"
                className="w-8 h-8 rounded-full bg-cream-card shadow-[0_6px_16px_-4px_rgba(61,35,20,0.2)] flex items-center justify-center text-cocoa cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </motion.div>

        {/* Cake Grid (Desktop/Tablet) & Compact Horizontal Side-Scrolling Strip (Mobile) */}
        {filteredCakes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-cream-card shadow-[0_18px_40px_-10px_rgba(61,35,20,0.18)] py-12 px-6 text-center"
          >
            <p className="font-serif text-xl sm:text-2xl text-cocoa mb-2">
              {CAKE_ITEMS_FALLBACK.emptyTitle}
            </p>
            <p className="text-xs sm:text-sm text-cocoa-muted mb-5 max-w-md mx-auto">
              {CAKE_ITEMS_FALLBACK.emptySubtitle}
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover transition-colors cursor-pointer"
            >
              View All Cakes
            </motion.button>
          </motion.div>
        ) : (
          <>
            <p className="sm:hidden text-[11px] text-cocoa-muted mb-2">
              Swipe sideways to browse · Tap any cake to customize
            </p>
            <div
              ref={carouselRef}
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 pt-2 pb-9 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pt-2 sm:pb-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-8 sm:overflow-visible no-scrollbar"
            >
              <AnimatePresence mode="popLayout">
                {filteredCakes.map((cake, index) => {
                  const isAdded = recentlyAddedId === cake.id;
                  return (
                    <motion.article
                      layout
                      key={cake.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      viewport={{ once: false, amount: 0.1 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(index * 0.04, 0.2),
                        ease: EASE_LUXURY,
                      }}
                      whileHover={{ y: -7 }}
                      className="group w-[68vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none flex flex-col rounded-2xl bg-cream-card overflow-hidden shadow-[0_18px_38px_-10px_rgba(61,35,20,0.22),0_8px_18px_-6px_rgba(61,35,20,0.12)] hover:shadow-[0_26px_50px_-10px_rgba(61,35,20,0.3),0_12px_22px_-6px_rgba(61,35,20,0.16)] transition-shadow duration-200"
                    >
                      {/* 4:3 Image Frame */}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => onSelectCake(cake)}
                        aria-label={`View details for ${cake.name}`}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-cream text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cocoa"
                      >
                        <CakeVisual
                          image={cake.image}
                          artVariant={cake.artVariant}
                          alt={cake.name}
                          className="transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </motion.button>

                      {/* Card Body with Raised Side & Bottom Depth */}
                      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4 border-t border-hairline bg-cream-card">
                        <div>
                          <p className="text-[11px] sm:text-xs text-cocoa-muted mb-1 truncate">
                            {cake.shortMeta}
                          </p>
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => onSelectCake(cake)}
                            className="text-left w-full cursor-pointer"
                          >
                            <h3 className="font-serif text-base sm:text-xl font-semibold text-cocoa group-hover:text-cocoa-hover transition-colors truncate sm:whitespace-normal">
                              {cake.name}
                            </h3>
                          </motion.button>
                          <p className="text-xs sm:text-sm text-cocoa-hover mt-1 line-clamp-2 leading-relaxed">
                            {cake.description}
                          </p>
                        </div>

                        <div className="pt-2.5 sm:pt-3 border-t border-hairline flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] sm:text-xs text-cocoa-muted block">From</span>
                            <span className="text-base sm:text-lg font-semibold text-cocoa tabular-nums">
                              ₹{cake.basePrice}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <motion.button
                              whileTap={{ scale: 0.93 }}
                              type="button"
                              onClick={() => onSelectCake(cake)}
                              className="hidden sm:inline-block px-3.5 py-2 rounded-full text-xs font-medium text-cocoa-hover hover:text-cocoa hover:bg-blush transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Details
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.92 }}
                              type="button"
                              onClick={() => handleQuickAdd(cake)}
                              className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa ${
                                isAdded
                                  ? 'bg-blush text-cocoa border border-blush-deep'
                                  : 'bg-cocoa text-cream-card hover:bg-cocoa-hover shadow-[0_8px_18px_-5px_rgba(61,35,20,0.38)]'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                                  <span>Add to Cart</span>
                                </>
                              )}
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
