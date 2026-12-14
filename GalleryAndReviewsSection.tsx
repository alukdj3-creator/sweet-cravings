import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { CakeItem, GalleryPhoto } from '../data/cakes';

interface GalleryAndReviewsSectionProps {
  onSelectCake: (cake: CakeItem) => void;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function GalleryAndReviewsSection({ onSelectCake }: GalleryAndReviewsSectionProps) {
  const { cakes, gallery, reviews, siteConfig } = useSiteContent();
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto]);

  const handleOrderSimilar = (linkedCakeId: string) => {
    const found = cakes.find((c) => c.id === linkedCakeId) || cakes[0];
    setActivePhoto(null);
    if (found) {
      onSelectCake(found);
    }
  };

  return (
    <section id="gallery" className="py-12 sm:py-20 px-4 sm:px-6 border-t border-hairline overflow-x-clip">
      <div className="max-w-6xl mx-auto space-y-12 sm:space-y-20">
        {/* Image Gallery */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.12 }}
            transition={{ duration: 0.55, ease: EASE_LUXURY }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6 sm:mb-10"
          >
            <div>
              <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-1.5 sm:mb-2">
                Curated Celebrations
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-cocoa">
                {siteConfig.brandName} Gallery
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-cocoa-hover max-w-md">
              A glimpse into custom birthday tiers, floral wedding center-pieces, and signature bakes from our kitchen.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
            {gallery.map((photo, idx) => (
              <motion.button
                key={photo.id}
                type="button"
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.04 }}
                transition={{
                  duration: 0.45,
                  delay: (idx % 3) * 0.05,
                  ease: EASE_LUXURY,
                }}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActivePhoto(photo)}
                className="group text-left rounded-xl sm:rounded-2xl overflow-hidden bg-cream-card shadow-[0_14px_30px_-8px_rgba(61,35,20,0.18),0_4px_12px_-3px_rgba(61,35,20,0.08)] hover:shadow-[0_22px_42px_-10px_rgba(61,35,20,0.26)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-cream">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-2.5 sm:p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-xs text-cocoa-muted truncate">{photo.occasion}</p>
                    <h3 className="font-serif text-xs sm:text-lg font-semibold text-cocoa truncate">
                      {photo.title}
                    </h3>
                  </div>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cocoa-muted group-hover:text-cocoa shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="pt-8 sm:pt-12 border-t border-hairline">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.12 }}
            transition={{ duration: 0.5, ease: EASE_LUXURY }}
            className="mb-6 sm:mb-10"
          >
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-1.5 sm:mb-2">
              Loved Across {siteConfig.shortLocation}
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-cocoa">
              Customer Reviews
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {reviews.map((review, idx) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.12 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE_LUXURY }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-cream-card shadow-[0_12px_28px_-8px_rgba(61,35,20,0.14)] p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3 sm:mb-4" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C68A3E] fill-[#C68A3E]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="font-serif text-base sm:text-lg text-cocoa leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-3 sm:pt-4 border-t border-hairline">
                  <p className="text-xs sm:text-sm font-semibold text-cocoa">{review.name}</p>
                  <p className="text-[11px] sm:text-xs text-cocoa-muted mt-0.5">
                    {review.cakeOrdered} · {review.role}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-cocoa/55 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            onClick={() => setActivePhoto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.26, ease: EASE_LUXURY }}
              className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-cream-card shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close photo preview"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-cream-card/95 shadow-md flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="aspect-[4/3] w-full bg-cream">
                <img
                  src={activePhoto.image}
                  alt={activePhoto.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-cocoa-muted mb-1">{activePhoto.occasion}</p>
                  <h3 className="font-serif text-2xl font-semibold text-cocoa">
                    {activePhoto.title}
                  </h3>
                  <p className="text-sm text-cocoa-hover mt-1">{activePhoto.caption}</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => handleOrderSimilar(activePhoto.linkedCakeId)}
                  className="px-5 py-2.5 rounded-full bg-cocoa text-cream-card text-xs font-medium hover:bg-cocoa-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Order This Style
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
