import { motion } from 'motion/react';

export interface DeliveryAddressData {
  houseAddress: string;
  areaLandmark: string;
  cityLocation: string;
  pinCode: string;
  deliveryNote: string;
}

export const INITIAL_DELIVERY_ADDRESS: DeliveryAddressData = {
  houseAddress: '',
  areaLandmark: '',
  cityLocation: 'Guwahati, Assam',
  pinCode: '',
  deliveryNote: '',
};

export function validateDeliveryAddress(addr: DeliveryAddressData): string | null {
  if (!addr.houseAddress.trim()) {
    return 'Please enter your house / flat number and street address.';
  }
  if (!addr.areaLandmark.trim()) {
    return 'Please enter your area / locality and nearby landmark.';
  }
  if (!addr.cityLocation.trim()) {
    return 'Please enter your delivery city / location.';
  }
  if (!/^\d{6}$/.test(addr.pinCode.trim())) {
    return 'Please enter a valid 6-digit PIN code (e.g., 781001).';
  }
  return null;
}

export function formatDeliveryAddressLines(addr: DeliveryAddressData): string {
  return [
    `• Home Address: ${addr.houseAddress.trim()}`,
    `• Area & Landmark: ${addr.areaLandmark.trim()}`,
    `• Location / City: ${addr.cityLocation.trim()}`,
    `• PIN Code: ${addr.pinCode.trim()}`,
    addr.deliveryNote.trim() ? `• Delivery Note: ${addr.deliveryNote.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

interface DeliveryAddressFieldsProps {
  idPrefix: string;
  value: DeliveryAddressData;
  onChange: (next: DeliveryAddressData) => void;
  surfaceClassName?: string;
}

export function DeliveryAddressFields({
  idPrefix,
  value,
  onChange,
  surfaceClassName = 'bg-cream',
}: DeliveryAddressFieldsProps) {
  const inputClass = `w-full px-3.5 py-2 rounded-xl ${surfaceClassName} border border-hairline text-xs sm:text-sm text-cocoa placeholder:text-cocoa-muted/75 focus:outline-none focus:border-cocoa transition-colors`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-2.5 pt-1"
    >
      <div>
        <label htmlFor={`${idPrefix}-house`} className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
          House / Flat No. &amp; Street Address *
        </label>
        <input
          id={`${idPrefix}-house`}
          type="text"
          value={value.houseAddress}
          onChange={(e) => onChange({ ...value, houseAddress: e.target.value })}
          placeholder="e.g., Flat 3B, Shanti Enclave, GS Road"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-area`} className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
          Area / Locality &amp; Nearby Landmark *
        </label>
        <input
          id={`${idPrefix}-area`}
          type="text"
          value={value.areaLandmark}
          onChange={(e) => onChange({ ...value, areaLandmark: e.target.value })}
          placeholder="e.g., Zoo Road, Near ABC Point"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor={`${idPrefix}-city`} className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
            Location / City *
          </label>
          <input
            id={`${idPrefix}-city`}
            type="text"
            value={value.cityLocation}
            onChange={(e) => onChange({ ...value, cityLocation: e.target.value })}
            placeholder="Guwahati, Assam"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-pin`} className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
            PIN Code *
          </label>
          <input
            id={`${idPrefix}-pin`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={value.pinCode}
            onChange={(e) =>
              onChange({ ...value, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) })
            }
            placeholder="781001"
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-note`} className="block text-[11px] sm:text-xs font-medium text-cocoa-hover mb-1">
          Delivery Instructions (Optional)
        </label>
        <input
          id={`${idPrefix}-note`}
          type="text"
          value={value.deliveryNote}
          onChange={(e) => onChange({ ...value, deliveryNote: e.target.value })}
          placeholder="e.g., Call at gate · Evening 6 PM"
          className={inputClass}
        />
      </div>
    </motion.div>
  );
}
