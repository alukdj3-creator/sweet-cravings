import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function AboutAndWhySection() {
  const { siteConfig } = useSiteContent();

  return (
    <section id="about" className="py-12 sm:py-20 px-4 sm:px-6 bg-cream-card border-t border-hairline overflow-x-clip">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* About Us Story */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.6, ease: EASE_LUXURY }}
          className="lg:col-span-5"
        >
          <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-2 sm:mb-3">
            {siteConfig.aboutEyebrow}
          </p>
          <h2
            className="font-serif text-2xl sm:text-4xl font-semibold text-cocoa leading-tight mb-4 sm:mb-6"
            style={{ textWrap: 'balance' }}
          >
            {siteConfig.aboutHeading}
          </h2>

          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base text-cocoa-hover leading-[1.7]">
            <p>{siteConfig.aboutParagraph1}</p>
            <p>{siteConfig.aboutParagraph2}</p>
          </div>

          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="mt-6 sm:mt-8 p-4 sm:p-6 rounded-2xl bg-blush shadow-[0_10px_28px_-10px_rgba(61,35,20,0.16)]"
          >
            <p className="font-serif text-base sm:text-lg font-semibold text-cocoa mb-1">
              {siteConfig.tagline}
            </p>
            <p className="text-xs sm:text-sm text-cocoa-hover">
              Freshly baked in {siteConfig.location} · Open daily {siteConfig.openingHours}
            </p>
          </motion.div>
        </motion.div>

        {/* Why Choose Us Editorial List */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_LUXURY }}
          >
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-2 sm:mb-3">
              The {siteConfig.brandName} Promise
            </p>
            <h3 className="font-serif text-xl sm:text-3xl font-semibold text-cocoa mb-4 sm:mb-6">
              {siteConfig.whyHeading}
            </h3>
          </motion.div>

          <div className="divide-y divide-hairline border-t border-b border-hairline">
            {siteConfig.whyItems.map((item, idx) => (
              <motion.div
                key={`${item.index}-${idx}`}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_LUXURY }}
                className="py-3.5 sm:py-5 flex items-start gap-3.5 sm:gap-6"
              >
                <span className="font-serif text-xs sm:text-sm font-semibold text-cocoa-muted tabular-nums pt-0.5 shrink-0">
                  {item.index}
                </span>
                <div className="flex-1">
                  <h4 className="font-serif text-base sm:text-lg font-semibold text-cocoa flex items-center gap-2">
                    <span>{item.title}</span>
                    {item.title === 'Made With Love' && (
                      <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B5485D] fill-[#B5485D]" aria-hidden="true" />
                    )}
                  </h4>
                  <p className="text-xs sm:text-sm text-cocoa-hover mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
