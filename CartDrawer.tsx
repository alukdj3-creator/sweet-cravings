import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { CartItem } from '../types/cart';
import { CakeVisual } from './CakeVisual';
import {
  DeliveryAddressData,
  DeliveryAddressFields,
  INITIAL_DELIVERY_ADDRESS,
  formatDeliveryAddressLines,
  validateDeliveryAddress,
} from './DeliveryAddressFields';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const { siteConfig } = useSiteContent();
  const [fulfillment, setFulfillment] = useState<'Home Delivery' | 'Bakery Pickup'>('Home Delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddressData>(INITIAL_DELIVERY_ADDRESS);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    total: number;
    customerName: string;
    fulfillment: string;
    whatsappUrl: string;
  } | null>(null);
  const waCartLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = fulfillment === 'Home Delivery' && subtotal > 0 && subtotal < 1000 ? 60 : 0;
  const total = subtotal + deliveryFee;

  const buildWhatsAppOrderUrl = () => {
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.weightLabel}, ${item.dietary}) × ${item.quantity} — ₹${
            item.unitPrice * item.quantity
          }${item.inscription ? ` [Message: "${item.inscription}"]` : ''}`
      )
      .join('\n');

    const addressBlock =
      fulfillment === 'Home Delivery'
        ? `\n${formatDeliveryAddressLines(deliveryAddress)}`
        : '';

    const message = `Hello ${siteConfig.brandName}! I'd like to book an order:\n\n${itemLines}\n\nFulfillment: ${fulfillment}\nSubtotal: ₹${subtotal}${
      deliveryFee > 0 ? `\nDelivery: ₹${deliveryFee}` : '\nDelivery: Free'
    }\nTotal: ₹${total}\n\nCustomer Details:\n• Name: ${customerName.trim()}\n• Phone: ${customerPhone.trim()}${addressBlock}`;

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleBookOnWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Please enter your name and phone number to book on WhatsApp.');
      return;
    }
    if (fulfillment === 'Home Delivery') {
      const addressErr = validateDeliveryAddress(deliveryAddress);
      if (addressErr) {
        setFormError(addressErr);
        return;
      }
    }
    setFormError('');
    const whatsappUrl = buildWhatsAppOrderUrl();
    waCartLinkRef.current?.setAttribute('href', whatsappUrl);
    waCartLinkRef.current?.click();
    setConfirmedOrder({
      total,
      customerName: customerName.trim(),
      fulfillment,
      whatsappUrl,
    });
    onClearCart();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-cocoa/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
          onClick={onClose}
        >
          <a
            ref={waCartLinkRef}
            href={buildWhatsAppOrderUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          >
            Open WhatsApp Order
          </a>

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="w-full max-w-md bg-cream-card h-full flex flex-col border-l border-hairline shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-hairline flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa">Your Sweet Bag</h2>
                <p className="text-xs text-cocoa-muted">
                  {items.reduce((acc, i) => acc + i.quantity, 0)} items · {siteConfig.shortLocation}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onClose}
                aria-label="Close cart drawer"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-hairline flex items-center justify-center text-cocoa hover:bg-blush transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 sm:py-5">
              {confirmedOrder ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center space-y-4"
                >
                  <div className="w-14 h-14 rounded-full bg-blush text-cocoa mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-cocoa">
                    WhatsApp Booking Ready
                  </h3>
                  <p className="text-sm text-cocoa-hover leading-relaxed">
                    Thank you, {confirmedOrder.customerName}! Your order of{' '}
                    <span className="font-semibold text-cocoa tabular-nums">₹{confirmedOrder.total}</span> (
                    {confirmedOrder.fulfillment}) is pre-filled in WhatsApp. Just tap{' '}
                    <span className="font-semibold text-cocoa">Send</span> there to confirm.
                  </p>
                  <div className="flex flex-col gap-2.5 pt-2">
                    <a
                      href={confirmedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-cocoa text-cream-card text-xs font-medium hover:bg-cocoa-hover transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Open WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        onClose();
                      }}
                      className="w-full py-2.5 rounded-full bg-cream border border-hairline text-cocoa text-xs font-medium hover:bg-blush transition-colors cursor-pointer"
                    >
                      Continue Exploring
                    </button>
                  </div>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-cream border border-hairline text-cocoa-muted mx-auto flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="font-serif text-xl text-cocoa">Your bag is empty</p>
                  <p className="text-sm text-cocoa-muted max-w-xs mx-auto">
                    Explore our freshly baked chocolate truffles, cheesecakes, and custom celebration cakes.
                  </p>
                  <a
                    href="#menu"
                    onClick={onClose}
                    className="inline-block px-6 py-2.5 rounded-full bg-cocoa text-cream-card text-sm font-medium hover:bg-cocoa-hover transition-colors"
                  >
                    Browse Cake Menu
                  </a>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Cart Items */}
                  <ul className="divide-y divide-hairline">
                    {items.map((item) => (
                      <li key={item.key} className="py-3.5 first:pt-0 flex gap-3.5">
                        <div className="w-18 h-14 sm:w-20 sm:h-16 rounded-xl overflow-hidden bg-cream shadow-[0_4px_12px_-3px_rgba(61,35,20,0.14)] shrink-0">
                          <CakeVisual image={item.image} artVariant={item.artVariant} alt={item.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-sm sm:text-base font-semibold text-cocoa truncate">
                              {item.name}
                            </h3>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-cocoa-muted hover:text-cocoa p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                          <p className="text-xs text-cocoa-muted mt-0.5">
                            {item.weightLabel} · {item.dietary}
                          </p>
                          {item.inscription && (
                            <p className="text-xs text-cocoa-hover italic mt-1 truncate">
                              Message: &ldquo;{item.inscription}&rdquo;
                            </p>
                          )}

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-hairline bg-cream px-1 py-0.5">
                              <motion.button
                                whileTap={{ scale: 0.85 }}
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </motion.button>
                              <span className="w-6 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <motion.button
                                whileTap={{ scale: 0.85 }}
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-cocoa hover:bg-blush cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </motion.button>
                            </div>

                            <span className="text-sm font-semibold text-cocoa tabular-nums">
                              ₹{item.unitPrice * item.quantity}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Fulfillment & Customer Form */}
                  <form
                    id="cart-checkout-form"
                    onSubmit={handleBookOnWhatsApp}
                    className="pt-4 border-t border-hairline space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {(['Home Delivery', 'Bakery Pickup'] as const).map((mode) => (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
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
                        <label htmlFor="cart-name" className="block text-[11px] font-medium text-cocoa-hover mb-1">
                          Your Name *
                        </label>
                        <input
                          id="cart-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full px-3.5 py-2 rounded-xl bg-cream border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa"
                        />
                      </div>
                      <div>
                        <label htmlFor="cart-phone" className="block text-[11px] font-medium text-cocoa-hover mb-1">
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="cart-phone"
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
                          idPrefix="cart"
                          value={deliveryAddress}
                          onChange={setDeliveryAddress}
                        />
                      )}
                    </AnimatePresence>

                    {formError && (
                      <p role="alert" className="text-xs font-medium text-[#9B2335]">
                        {formError}
                      </p>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {items.length > 0 && !confirmedOrder && (
              <div className="px-5 sm:px-6 py-4 sm:py-5 border-t border-hairline bg-cream space-y-3">
                <div className="space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-cocoa-hover">
                    <span>Subtotal</span>
                    <span className="tabular-nums">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-cocoa-hover">
                    <span>
                      {fulfillment === 'Home Delivery' ? 'Delivery (Free ≥ ₹1,000)' : 'Store Pickup'}
                    </span>
                    <span className="tabular-nums">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base font-semibold text-cocoa pt-1.5 border-t border-hairline">
                    <span>Total Payable</span>
                    <span className="tabular-nums">₹{total}</span>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  form="cart-checkout-form"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-cocoa text-cream-card text-xs sm:text-sm font-medium hover:bg-cocoa-hover shadow-[0_8px_20px_-6px_rgba(61,35,20,0.35)] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Book Order on WhatsApp</span>
                </motion.button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
