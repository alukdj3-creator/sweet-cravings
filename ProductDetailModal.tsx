import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Clock, MessageCircle, Minus, Plus, ShoppingBag, Users, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { CakeItem } from '../data/cakes';
import { getCakeSizeOptions } from '../types/cart';
import { CakeVisual } from './CakeVisual';
import {
  DeliveryAddressData,
  DeliveryAddressFields,
  INITIAL_DELIVERY_ADDRESS,
  formatDeliveryAddressLines,
  validateDeliveryAddress,
} from './DeliveryAddressFields';

interface ProductDetailModalProps {
  cake: CakeItem | null;
  onClose: () => void;
  onAddToCart: (payload: {
    cake: CakeItem;
    weightLabel: string;
    unitPrice: number;
    dietary: 'Classic' | 'Eggless';
    inscription: string;
    quantity: number;
  }) => void;
}

export function ProductDetailModal({ cake, onClose, onAddToCart }: ProductDetailModalProps) {
  const { siteConfig } = useSiteContent();
  const sizeOptions = cake ? getCakeSizeOptions(cake.id, cake.basePrice) : [];
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [dietary, setDietary] = useState<'Classic' | 'Eggless'>('Eggless');
  const [inscription, setInscription] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Inline WhatsApp Customer Details Form state
  const [showWhatsAppForm, setShowWhatsAppForm] = useState(false);
  const [fulfillment, setFulfillment] = useState<'Home Delivery' | 'Bakery Pickup'>('Home Delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddressData>(INITIAL_DELIVERY_ADDRESS);
  const [waError, setWaError] = useState('');
  const waDirectLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    setSelectedSizeIndex(0);
    setDietary('Eggless');
    setInscription('');
    setQuantity(1);
    setShowWhatsAppForm(false);
    setFulfillment('Home Delivery');
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress(INITIAL_DELIVERY_ADDRESS);
    setWaError('');
  }, [cake]);

  useEffect(() => {
    if (!cake) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cake, onClose]);

  const activeSize = sizeOptions[selectedSizeIndex] || sizeOptions[0];
  const lineTotal = activeSize ? activeSize.price * quantity : 0;

  const handleAddToCartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cake || !activeSize) return;
    onAddToCart({
      cake,
      weightLabel: activeSize.label,
      unitPrice: activeSize.price,
      dietary,
      inscription: inscription.trim(),
      quantity,
    });
    onClose();
  };

  const buildDirectWhatsAppUrl = () => {
    if (!cake || !activeSize) return '#';
    const addressBlock =
      fulfillment === 'Home Delivery'
        ? `\n${formatDeliveryAddressLines(deliveryAddress)}`
        : '';

    const message = `Hello ${siteConfig.brandName}! I would like to book this cake:\n\n• Cake: ${cake.name}\n• Size: ${
      activeSize.label
    }\n• Preference: ${dietary}\n• Quantity: ${quantity}${
      inscription.trim() ? `\n• Message on Cake: "${inscription.trim()}"` : ''
    }\n• Total: ₹${lineTotal}\n\nCustomer Details:\n• Name: ${customerName.trim()}\n• Phone: ${customerPhone.trim()}\n• Fulfillment: ${fulfillment}${addressBlock}`;
    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleConfirmWhatsAppBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setWaError('Please fill in your name and phone number.');
      return;
    }
    if (fulfillment === 'Home Delivery') {
      const addressErr = validateDeliveryAddress(deliveryAddress);
      if (addressErr) {
        setWaError(addressErr);
        return;
      }
    }
    setWaError('');
    const url = buildDirectWhatsAppUrl();
    waDirectLinkRef.current?.setAttribute('href', url);
    waDirectLinkRef.current?.click();
    onClose();
  };

  return (
    <AnimatePresence>
      {cake && activeSize && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-cocoa/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={onClose}
        >
          <a
            ref={waDirectLinkRef}
            href={buildDirectWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          >
            Open WhatsApp Cake Order
          </a>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-cream-card shadow-[0_28px_60px_-15px_rgba(61,35,20,0.35)] grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={onClose}
              aria-label="Close cake details"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-cream-card/95 shadow-[0_4px_12px_rgba(61,35,20,0.14)] flex items-center justify-center text-cocoa hover:bg-blush transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>

            {/* Left Media & Ingredients */}
            <div className="md:col-span-6 bg-cream p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-[0_14px_32px_-8px_rgba(61,35,20,0.2)] bg-cream-card">
                <CakeVisual image={cake.image} artVariant={cake.artVariant} alt={cake.name} />
              </div>

              <div className="space-y-3 sm:space-y-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-cocoa-hover">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cocoa-muted" aria-hidden="true" />
                    {cake.prepTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-cocoa-muted" aria-hidden="true" />
                    {activeSize.serves}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium text-cocoa-muted mb-1">Crafted With</p>
                  <p className="text-xs sm:text-sm text-cocoa-hover leading-relaxed">
                    {cake.ingredients.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Elevated Purchase Side Panel */}
            <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-5 bg-cream-card shadow-[-12px_0_32px_-14px_rgba(61,35,20,0.16)]">
              <AnimatePresence mode="wait">
                {showWhatsAppForm ? (
                  <motion.form
                    key="wa-details-form"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    onSubmit={handleConfirmWhatsAppBooking}
                    className="flex-1 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => {
                          setShowWhatsAppForm(false);
                          setWaError('');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-cocoa-muted hover:text-cocoa mb-3 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Cake Options</span>
                      </motion.button>

                      <h2 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa mb-1 pr-8">
                        Complete WhatsApp Booking
                      </h2>
                      <p className="text-xs text-cocoa-muted mb-3.5">
                        {cake.name} · {activeSize.label} · {dietary} × {quantity} —{' '}
                        <span className="font-semibold text-cocoa tabular-nums">₹{lineTotal}</span>
                      </p>

                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          {(['Home Delivery', 'Bakery Pickup'] as const).map((mode) => (
                            <motion.button
                              whileTap={{ scale: 0.96 }}
                              key={mode}
                              type="button"
                              onClick={() => setFulfillment(mode)}
                              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                                fulfillment === mode
                                  ? 'bg-blush text-cocoa border-blush-deep'
                                  : 'bg-cream text-cocoa-hover border-hairline'
                              }`}
                            >
                              {mode}
                            </motion.button>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label htmlFor="modal-wa-name" className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
                              Your Name *
                            </label>
                            <input
                              id="modal-wa-name"
                              type="text"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Full name"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                            />
                          </div>

                          <div>
                            <label htmlFor="modal-wa-phone" className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
                              Phone / WhatsApp *
                            </label>
                            <input
                              id="modal-wa-phone"
                              type="tel"
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder={siteConfig.phone}
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                            />
                          </div>
                        </div>

                        <AnimatePresence>
                          {fulfillment === 'Home Delivery' && (
                            <DeliveryAddressFields
                              idPrefix="modal-wa"
                              value={deliveryAddress}
                              onChange={setDeliveryAddress}
                            />
                          )}
                        </AnimatePresence>

                        {waError && (
                          <p role="alert" className="text-xs font-medium text-[#9B2335]">
                            {waError}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-hairline">
                      <motion.button
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.4)] transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Send Booking to WhatsApp · ₹{lineTotal}</span>
                      </motion.button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="cake-options-form"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    onSubmit={handleAddToCartSubmit}
                    className="flex-1 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <p className="text-xs text-cocoa-muted mb-1 pr-10">
                        {cake.categories.join(' · ')}
                      </p>
                      <h2
                        id="product-modal-title"
                        className="font-serif text-2xl sm:text-3xl font-semibold text-cocoa mb-1.5 pr-8"
                      >
                        {cake.name}
                      </h2>
                      <p className="text-xl sm:text-2xl font-semibold text-cocoa tabular-nums mb-2.5">
                        ₹{lineTotal}
                      </p>
                      <p className="text-xs sm:text-sm text-cocoa-hover leading-relaxed mb-5">
                        {cake.description}
                      </p>

                      {/* Size / Weight Selector */}
                      <div className="mb-4">
                        <span className="block text-xs font-medium text-cocoa-muted mb-2">
                          Select Size &amp; Weight
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {sizeOptions.map((opt, idx) => {
                            const active = idx === selectedSizeIndex;
                            return (
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                key={opt.label}
                                type="button"
                                onClick={() => setSelectedSizeIndex(idx)}
                                className={`px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                                  active
                                    ? 'bg-cocoa text-cream-card shadow-[0_8px_18px_-6px_rgba(61,35,20,0.4)] -translate-y-0.5'
                                    : 'bg-cream text-cocoa shadow-[0_3px_10px_-3px_rgba(61,35,20,0.1)] hover:bg-blush'
                                }`}
                              >
                                <span className="block text-xs font-medium whitespace-nowrap">{opt.label}</span>
                                <span
                                  className={`block text-xs tabular-nums mt-0.5 ${
                                    active ? 'text-blush' : 'text-cocoa-muted'
                                  }`}
                                >
                                  ₹{opt.price}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Dietary Preference */}
                      <div className="mb-4">
                        <span className="block text-xs font-medium text-cocoa-muted mb-2">
                          Recipe Preference
                        </span>
                        <div className="inline-flex rounded-full p-1 bg-cream border border-hairline">
                          {(['Eggless', 'Classic'] as const).map((option) => (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              key={option}
                              type="button"
                              onClick={() => setDietary(option)}
                              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                dietary === option
                                  ? 'bg-cocoa text-cream-card'
                                  : 'text-cocoa-hover hover:text-cocoa'
                              }`}
                            >
                              {option === 'Eggless' ? '100% Eggless' : 'Classic Recipe'}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Custom Cake Inscription */}
                      <div className="mb-1">
                        <label htmlFor="cake-inscription" className="block text-xs font-medium text-cocoa-muted mb-1.5">
                          Message on Cake (Optional)
                        </label>
                        <input
                          id="cake-inscription"
                          type="text"
                          maxLength={45}
                          value={inscription}
                          onChange={(e) => setInscription(e.target.value)}
                          placeholder="e.g., Happy Birthday Aarav!"
                          className="w-full px-3.5 py-2 rounded-xl bg-cream border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                        />
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-4 border-t border-hairline space-y-2.5">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="inline-flex items-center rounded-full border border-hairline bg-cream px-1.5 py-1">
                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </motion.button>
                          <span className="w-7 sm:w-8 text-center text-xs sm:text-sm font-medium tabular-nums text-cocoa">
                            {quantity}
                          </span>
                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                            aria-label="Increase quantity"
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>

                        <motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.96 }}
                          type="submit"
                          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.4)] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                          <span>Add to Cart · ₹{lineTotal}</span>
                        </motion.button>
                      </div>

                      <motion.button
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => setShowWhatsAppForm(true)}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-blush text-cocoa border border-blush-deep text-xs font-medium hover:bg-blush-deep transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Order This Cake via WhatsApp</span>
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
