import { motion } from 'motion/react';
import { ArrowRight, Clock, MessageCircle, PhoneCall } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface HeroSectionProps {
  onOrderNow: () => void;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function HeroSection({ onOrderNow }: HeroSectionProps) {
  const { siteConfig } = useSiteContent();

  const directWhatsAppUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${siteConfig.brandName}! I would like to connect and order a cake.`
  )}`;

  return (
    <section id="home" className="pt-5 pb-10 sm:pt-12 sm:pb-20 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-stretch">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col justify-center py-1 lg:py-4">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_LUXURY }}
            className="text-[11px] sm:text-sm font-medium tracking-wide text-cocoa-muted mb-2.5 sm:mb-4"
          >
            {siteConfig.businessType} · {siteConfig.location} · Est. {siteConfig.established}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_LUXURY }}
            className="font-serif text-[1.75rem] sm:text-[2.75rem] lg:text-[3.4rem] leading-[1.14] font-semibold text-cocoa mb-3.5 sm:mb-5 max-w-xl"
            style={{ textWrap: 'balance' }}
          >
            {siteConfig.heroHeading}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE_LUXURY }}
            className="text-sm sm:text-[17px] leading-[1.6] text-cocoa-hover mb-5 sm:mb-7 max-w-xl"
          >
            {siteConfig.heroSubheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: EASE_LUXURY }}
            className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-8"
          >
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              href="#menu"
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.35)] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
            >
              <span>{siteConfig.heroCtaExplore}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </motion.a>

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOrderNow}
              className="inline-flex items-center justify-center px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-blush text-cocoa border border-hairline text-xs sm:text-sm font-medium hover:bg-blush-deep transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
            >
              {siteConfig.heroCtaOrder}
            </motion.button>
          </motion.div>

          {/* Professional Bakery Hours & Direct Connect Bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.55, delay: 0.3, ease: EASE_LUXURY }}
            className="rounded-2xl bg-cream-card shadow-[0_10px_28px_-8px_rgba(61,35,20,0.12)] border border-hairline p-3.5 sm:p-4 space-y-3 transition-shadow hover:shadow-[0_14px_34px_-8px_rgba(61,35,20,0.18)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-hairline">
              <div className="flex items-center gap-2.5">
                <motion.div
                  whileTap={{ scale: 0.9, rotate: -10 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="w-8 h-8 rounded-full bg-blush text-cocoa flex items-center justify-center shrink-0"
                >
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </motion.div>
                <div>
                  <p className="text-[11px] font-medium text-cocoa-muted">Bakery Hours · Open Daily</p>
                  <p className="text-xs sm:text-sm font-semibold text-cocoa tabular-nums">
                    {siteConfig.openingHours}
                  </p>
                </div>
              </div>

              <p className="font-serif italic text-xs sm:text-sm text-cocoa-hover">
                &ldquo;{siteConfig.tagline}&rdquo;
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-medium text-cocoa-muted">Direct Connect</span>
              <div className="flex items-center gap-2">
                <motion.a
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cocoa text-cream-card text-xs font-medium hover:bg-cocoa-hover shadow-[0_6px_14px_-4px_rgba(61,35,20,0.3)] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </motion.a>
                <motion.a
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cream border border-hairline text-cocoa text-xs font-medium hover:bg-blush transition-colors whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </motion.a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Showcase Photography */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: EASE_LUXURY }}
          className="lg:col-span-6 flex"
        >
          <div className="w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-blush shadow-[0_18px_42px_-12px_rgba(61,35,20,0.22)] aspect-[16/11] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[460px]">
            <img
              src={siteConfig.heroImage}
              alt={`${siteConfig.brandName} signature handcrafted celebration cake`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
