import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  DeliveryAddressData,
  DeliveryAddressFields,
  INITIAL_DELIVERY_ADDRESS,
  formatDeliveryAddressLines,
  validateDeliveryAddress,
} from './DeliveryAddressFields';

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function ContactSection() {
  const { siteConfig } = useSiteContent();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday Cake');
  const [fulfillment, setFulfillment] = useState<'Home Delivery' | 'Bakery Pickup'>('Home Delivery');
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddressData>(INITIAL_DELIVERY_ADDRESS);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const waLinkRef = useRef<HTMLAnchorElement>(null);

  const quickWhatsAppUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${siteConfig.brandName}! I would like to book a cake.`
  )}`;

  const addressBlock =
    fulfillment === 'Home Delivery'
      ? `\n${formatDeliveryAddressLines(deliveryAddress)}`
      : '';

  const formWhatsAppUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${siteConfig.brandName}! New Cake Booking:\n• Name: ${name.trim()}\n• Phone: ${phone.trim()}\n• Occasion: ${occasion}\n• Fulfillment: ${fulfillment}${addressBlock}\n• Cake Details & Date: ${message.trim()}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please fill in your name, phone number, and cake details.');
      return;
    }
    if (fulfillment === 'Home Delivery') {
      const addressErr = validateDeliveryAddress(deliveryAddress);
      if (addressErr) {
        setError(addressErr);
        return;
      }
    }
    setError('');
    setSubmitted(true);
    waLinkRef.current?.click();
  };

  return (
    <section id="contact" className="py-12 sm:py-20 px-4 sm:px-6 bg-cream-card border-t border-hairline overflow-x-clip">
      {/* Hidden anchor triggered directly inside submit gesture to open WhatsApp without window.open */}
      <a
        ref={waLinkRef}
        href={formWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      >
        Open WhatsApp Booking
      </a>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
        {/* Contact Details & WhatsApp Direct */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, ease: EASE_LUXURY }}
          className="lg:col-span-5 space-y-5 sm:space-y-6"
        >
          <div>
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-cocoa-muted mb-1.5 sm:mb-2">
              WhatsApp Cake Booking
            </p>
            <h2
              className="font-serif text-2xl sm:text-4xl font-semibold text-cocoa mb-3 sm:mb-4"
              style={{ textWrap: 'balance' }}
            >
              Let&apos;s Bake Something Unforgettable
            </h2>
            <p className="text-sm sm:text-base text-cocoa-hover leading-relaxed">
              Have a custom theme cake in mind or planning a celebration in {siteConfig.shortLocation}? Fill in your
              booking details and confirm directly on WhatsApp.
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-hairline text-sm text-cocoa">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-cocoa-muted mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-cocoa-muted">Phone &amp; WhatsApp</p>
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                  className="font-medium hover:underline underline-offset-4 tabular-nums"
                >
                  {siteConfig.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-cocoa-muted mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-cocoa-muted">Email</p>
                <a href={`mailto:${siteConfig.email}`} className="font-medium hover:underline underline-offset-4">
                  {siteConfig.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-cocoa-muted mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-cocoa-muted">Bakery Location</p>
                <p className="font-medium">{siteConfig.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-cocoa-muted mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-cocoa-muted">Opening Hours</p>
                <p className="font-medium tabular-nums">Daily · {siteConfig.openingHours}</p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-cocoa text-cream-card text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.35)] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </motion.a>
          </div>
        </motion.div>

        {/* WhatsApp Booking Form */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE_LUXURY }}
          className="lg:col-span-7"
        >
          <div className="rounded-3xl bg-cream shadow-[0_14px_36px_-10px_rgba(61,35,20,0.14)] p-5 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-blush text-cocoa mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-cocoa">
                  WhatsApp Booking Ready, {name}!
                </h3>
                <p className="text-sm text-cocoa-hover max-w-md mx-auto leading-relaxed">
                  All your details for <span className="font-medium text-cocoa">{occasion}</span> have been
                  pre-filled in WhatsApp. Just tap <span className="font-medium text-cocoa">Send</span> in WhatsApp
                  to confirm your booking.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={formWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-cocoa text-cream-card text-xs font-medium hover:bg-cocoa-hover transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                      setDeliveryAddress(INITIAL_DELIVERY_ADDRESS);
                      setMessage('');
                    }}
                    className="px-5 py-2.5 rounded-full bg-cream-card border border-hairline text-xs font-medium text-cocoa hover:bg-blush cursor-pointer"
                  >
                    Book Another Cake
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa mb-1">
                  Book Your Custom Cake
                </h3>
                <p className="text-xs sm:text-sm text-cocoa-muted mb-3">
                  Fill in your details below — WhatsApp will open automatically with everything pre-filled.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-cocoa-hover mb-1">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-cream-card border border-hairline text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-medium text-cocoa-hover mb-1">
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={siteConfig.phone}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-cream-card border border-hairline text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="contact-occasion" className="block text-xs font-medium text-cocoa-hover mb-1">
                      Celebration Category
                    </label>
                    <select
                      id="contact-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-cream-card border border-hairline text-sm text-cocoa focus:outline-none focus:border-cocoa"
                    >
                      <option value="Birthday Cake">Birthday Cake</option>
                      <option value="Wedding Cake">Wedding Cake</option>
                      <option value="Anniversary Cake">Anniversary Cake</option>
                      <option value="Chocolate Cake">Chocolate Cake</option>
                      <option value="Cupcakes">Cupcakes</option>
                      <option value="Customized Cake">Customized Cake</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-cocoa-hover mb-1">
                      Fulfillment Mode
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Home Delivery', 'Bakery Pickup'] as const).map((mode) => (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          key={mode}
                          type="button"
                          onClick={() => setFulfillment(mode)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            fulfillment === mode
                              ? 'bg-cocoa text-cream-card border-cocoa'
                              : 'bg-cream-card text-cocoa-hover border-hairline'
                          }`}
                        >
                          {mode}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {fulfillment === 'Home Delivery' && (
                    <DeliveryAddressFields
                      idPrefix="contact"
                      value={deliveryAddress}
                      onChange={setDeliveryAddress}
                      surfaceClassName="bg-cream-card"
                    />
                  )}
                </AnimatePresence>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-cocoa-hover mb-1">
                    Cake Details &amp; Delivery Date *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Preferred flavor, weight (500g / 1kg / 2kg), delivery date & time, and any message on cake..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-card border border-hairline text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#9B2335]">
                    {error}
                  </p>
                )}

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-cocoa text-cream-card text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.35)] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Book Cake on WhatsApp</span>
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
