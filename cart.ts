import { CakeArtVariant } from '../data/cakes';

export interface CartItem {
  key: string;
  cakeId: string;
  name: string;
  image?: string;
  artVariant: CakeArtVariant;
  weightLabel: string;
  dietary: 'Classic' | 'Eggless';
  inscription: string;
  unitPrice: number;
  quantity: number;
}

export interface SizeOption {
  label: string;
  price: number;
  serves: string;
}

export function getCakeSizeOptions(cakeId: string, basePrice: number): SizeOption[] {
  if (cakeId === 'blush-floral-wedding') {
    return [
      { label: '2 kg (2 Tier)', price: basePrice, serves: '20–24 slices' },
      { label: '3 kg (2 Tier)', price: 3699, serves: '30–35 slices' },
      { label: '4 kg (3 Tier)', price: 4799, serves: '42–48 slices' },
    ];
  }
  if (cakeId === 'artisan-cupcakes-box') {
    return [
      { label: 'Box of 6', price: basePrice, serves: '6 cupcakes' },
      { label: 'Box of 12', price: 849, serves: '12 cupcakes' },
    ];
  }
  return [
    { label: '500g', price: basePrice, serves: '4–6 slices' },
    { label: '1 kg', price: Math.round((basePrice * 1.85) / 10) * 10 - 1, serves: '10–12 slices' },
    { label: '2 kg', price: Math.round((basePrice * 3.5) / 10) * 10 - 1, serves: '20–24 slices' },
  ];
}
