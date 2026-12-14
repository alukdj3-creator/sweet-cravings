export type CakeCategory =
  | 'All'
  | 'Birthday Cakes'
  | 'Wedding Cakes'
  | 'Anniversary Cakes'
  | 'Chocolate Cakes'
  | 'Cupcakes'
  | 'Customized Cakes';

export type CakeArtVariant =
  | 'chocolate-truffle'
  | 'red-velvet'
  | 'black-forest'
  | 'white-forest'
  | 'strawberry-cream'
  | 'blueberry-cheesecake'
  | 'vanilla-birthday'
  | 'premium-oreo'
  | 'wedding-custom'
  | 'cupcake-box';

export interface CakeItem {
  id: string;
  name: string;
  basePrice: number;
  categories: Exclude<CakeCategory, 'All'>[];
  shortMeta: string;
  description: string;
  ingredients: string[];
  servings: string;
  prepTime: string;
  egglessAvailable: boolean;
  image?: string;
  artVariant: CakeArtVariant;
  featuredTag?: string;
}

export interface WeightOption {
  label: string;
  multiplier: number;
  serves: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  cakeOrdered: string;
  rating: number;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  occasion: string;
  image: string;
  caption: string;
  linkedCakeId: string;
}

export const BUSINESS_INFO = {
  brandName: 'Sweet Cravings',
  tagline: 'Every Slice Tells a Sweet Story.',
  businessType: 'Premium Cake & Bakery Shop',
  location: 'Guwahati, Assam, India',
  shortLocation: 'Guwahati, Assam',
  established: '2021',
  phone: '+91 93954 50827',
  whatsappNumber: '919395450827',
  email: 'hello@sweetcravings.in',
  openingHours: '10:00 AM – 10:00 PM',
  heroImage: '/src/assets/images/hero_luxury_cake_1797176790072.jpg',
};

export const CATEGORY_FILTERS: { id: CakeCategory; label: string }[] = [
  { id: 'All', label: 'All Cakes' },
  { id: 'Birthday Cakes', label: 'Birthday Cakes' },
  { id: 'Wedding Cakes', label: 'Wedding Cakes' },
  { id: 'Anniversary Cakes', label: 'Anniversary Cakes' },
  { id: 'Chocolate Cakes', label: 'Chocolate Cakes' },
  { id: 'Cupcakes', label: 'Cupcakes' },
  { id: 'Customized Cakes', label: 'Customized Cakes' },
];

export const WEIGHT_OPTIONS: WeightOption[] = [
  { label: '500g', multiplier: 1, serves: '4–6 slices' },
  { label: '1 kg', multiplier: 1.85, serves: '10–12 slices' },
  { label: '2 kg', multiplier: 3.5, serves: '20–24 slices' },
];

export const CAKES: CakeItem[] = [
  {
    id: 'chocolate-truffle',
    name: 'Chocolate Truffle Cake',
    basePrice: 599,
    categories: ['Chocolate Cakes', 'Birthday Cakes', 'Anniversary Cakes'],
    shortMeta: 'Chocolate · Signature Best Seller',
    description:
      'Three moist dark cocoa sponge layers enveloped in velvety Belgian dark chocolate ganache and finished with hand-curled chocolate ribbons.',
    ingredients: ['54% Dark Couverture Chocolate', 'Fresh Whipped Cream', 'Dutch Cocoa Sponge', 'Pure Butter'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 3 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_chocolate_truffle_1797176790377.jpg',
    artVariant: 'chocolate-truffle',
    featuredTag: 'House Favorite',
  },
  {
    id: 'red-velvet',
    name: 'Red Velvet Cake',
    basePrice: 799,
    categories: ['Anniversary Cakes', 'Wedding Cakes', 'Birthday Cakes'],
    shortMeta: 'Anniversary · Cream Cheese Frosting',
    description:
      'Tender crimson buttermilk cocoa sponge layered with silky Madagascar vanilla bean cream cheese frosting and a delicate velvet crumb crown.',
    ingredients: ['Velvet Cocoa Sponge', 'Whipped Cream Cheese', 'Madagascar Vanilla', 'Cultured Buttermilk'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 4 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_red_velvet_1797176790119.jpg',
    artVariant: 'red-velvet',
    featuredTag: 'Romantic Pick',
  },
  {
    id: 'black-forest',
    name: 'Black Forest Cake',
    basePrice: 549,
    categories: ['Chocolate Cakes', 'Birthday Cakes'],
    shortMeta: 'Classic · Cherry & Dark Cocoa',
    description:
      'Airy chocolate sponge lightly brushed with cherry syrup, stacked with freshly whipped Chantilly cream, tart dark cherries, and shaved chocolate.',
    ingredients: ['Dark Chocolate Sponge', 'Fresh Chantilly Cream', 'Tart Cherry Compote', 'Dark Chocolate Flakes'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 3 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_black_forest_1797248134620.jpg',
    artVariant: 'black-forest',
  },
  {
    id: 'white-forest',
    name: 'White Forest Cake',
    basePrice: 649,
    categories: ['Birthday Cakes', 'Anniversary Cakes'],
    shortMeta: 'Classic · White Chocolate & Berries',
    description:
      'Cloud-soft vanilla bean sponge layered with sweet whipped cream, juicy cherry filling, and generous curls of ivory Belgian white chocolate.',
    ingredients: ['Vanilla Sponge', 'Belgian White Chocolate', 'Cherry Compote', 'Fresh Dairy Cream'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 3 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_white_forest_1797248136912.jpg',
    artVariant: 'white-forest',
  },
  {
    id: 'strawberry-cream',
    name: 'Strawberry Cream Cake',
    basePrice: 699,
    categories: ['Birthday Cakes', 'Anniversary Cakes', 'Customized Cakes'],
    shortMeta: 'Fruit & Floral · Fresh Strawberry',
    description:
      'Delicate vanilla sponge frosted in pastel blush strawberry buttercream, filled with house-made berry compote and crowned with glazed fresh strawberries.',
    ingredients: ['Fresh Farm Strawberries', 'Pastel Berry Buttercream', 'Vanilla Sponge', 'Strawberry Preserve'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 4 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_strawberry_cream_1797176790278.jpg',
    artVariant: 'strawberry-cream',
    featuredTag: 'Seasonal Fresh',
  },
  {
    id: 'blueberry-cheesecake',
    name: 'Blueberry Cheesecake',
    basePrice: 899,
    categories: ['Anniversary Cakes', 'Customized Cakes'],
    shortMeta: 'Artisan Bake · Baked Cheesecake',
    description:
      'Slow-baked creamy cheese filling over a toasted golden butter biscuit base, finished with a glossy wild blueberry compote and fresh berries.',
    ingredients: ['Cream Cheese', 'Wild Blueberry Compote', 'Toasted Butter Biscuit Base', 'Lemon Zest'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 4 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_blueberry_cheesecake_1797176791620.jpg',
    artVariant: 'blueberry-cheesecake',
    featuredTag: 'Chef Special',
  },
  {
    id: 'vanilla-birthday',
    name: 'Vanilla Birthday Cake',
    basePrice: 499,
    categories: ['Birthday Cakes', 'Customized Cakes'],
    shortMeta: 'Celebration · Customizable Frosting',
    description:
      'Our timeless golden vanilla bean celebration cake with light whipped cream rosettes, custom pastel lettering, and crisp festive sugar pearls.',
    ingredients: ['Pure Vanilla Bean Extract', 'Light Whipped Cream', 'Golden Butter Sponge', 'Edible Sugar Pearls'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 2 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_vanilla_birthday_1797248134771.jpg',
    artVariant: 'vanilla-birthday',
  },
  {
    id: 'premium-oreo',
    name: 'Premium Oreo Cake',
    basePrice: 749,
    categories: ['Chocolate Cakes', 'Birthday Cakes'],
    shortMeta: 'Chocolate · Cookies & Cream Crunch',
    description:
      'Rich chocolate sponge layered with whipped cookies-and-cream frosting, dark ganache drips, and crunchy whole Oreo cookies perched on top.',
    ingredients: ['Crushed Oreo Cookies', 'Dark Chocolate Ganache', 'Cookies & Cream Frosting', 'Cocoa Sponge'],
    servings: '500g (4–6 slices)',
    prepTime: 'Freshly prepared in 3 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_premium_oreo_1797248134698.jpg',
    artVariant: 'premium-oreo',
  },
  {
    id: 'blush-floral-wedding',
    name: 'Blush Floral Tiered Cake',
    basePrice: 2499,
    categories: ['Wedding Cakes', 'Anniversary Cakes', 'Customized Cakes'],
    shortMeta: 'Bespoke Tier · Wedding & Milestones',
    description:
      'Two-tier couture celebration cake frosted in ivory and blush Swiss meringue buttercream, hand-decorated with sugar peonies and edible gold leaf.',
    ingredients: ['Swiss Meringue Buttercream', 'Choice of Signature Sponge', 'Handcrafted Sugar Florals', '24k Edible Gold Leaf'],
    servings: '2 kg Base Tier (20+ slices)',
    prepTime: 'Pre-order 24 hrs in advance',
    egglessAvailable: true,
    image: '/src/assets/images/cake_wedding_custom_1797176792209.jpg',
    artVariant: 'wedding-custom',
    featuredTag: 'Bespoke Couture',
  },
  {
    id: 'artisan-cupcakes-box',
    name: 'Assorted Gourmet Cupcakes (6 Pcs)',
    basePrice: 449,
    categories: ['Cupcakes', 'Birthday Cakes', 'Customized Cakes'],
    shortMeta: 'Cupcakes · Box of 6 Assorted',
    description:
      'A curated gift box of six freshly baked cupcakes featuring Chocolate Truffle, Red Velvet, and Strawberry Cream swirls with luxury pastel piping.',
    ingredients: ['Belgian Cocoa', 'Fresh Berry Compote', 'Cream Cheese Swirl', 'Madagascar Vanilla'],
    servings: 'Box of 6 cupcakes',
    prepTime: 'Freshly prepared in 2 hrs',
    egglessAvailable: true,
    image: '/src/assets/images/cake_gourmet_cupcakes_1797248135016.jpg',
    artVariant: 'cupcake-box',
  },
];

export const WHY_CHOOSE_US = [
  {
    index: '01',
    title: 'Freshly Baked Every Day',
    detail: 'Small-batch sponges baked every morning in our Guwahati kitchen so every slice arrives pillow-soft.',
  },
  {
    index: '02',
    title: 'Premium Quality Ingredients',
    detail: 'Pure dairy cream, Belgian couverture chocolate, and real fruit compotes—never artificial premixes.',
  },
  {
    index: '03',
    title: 'Beautiful Custom Designs',
    detail: 'Tailored color palettes, hand-piped florals, and reference-matched tiered cakes crafted to order.',
  },
  {
    index: '04',
    title: 'Affordable Prices',
    detail: 'Artisan patisserie craftsmanship priced thoughtfully for everyday birthdays and grand milestones alike.',
  },
  {
    index: '05',
    title: 'Timely Guwahati Delivery',
    detail: 'Chilled, careful doorstep delivery across Guwahati between 10:00 AM and 10:00 PM daily.',
  },
  {
    index: '06',
    title: 'Made With Love',
    detail: 'Every batter whisked, frosted, and boxed with personal care so your celebration feels unforgettable.',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'priya',
    name: 'Priya Sharma',
    role: 'Birthday Celebration · Guwahati',
    quote: 'Absolutely delicious! The chocolate cake was soft, fresh, and beautifully designed.',
    cakeOrdered: 'Chocolate Truffle Cake',
    rating: 5,
  },
  {
    id: 'rahul',
    name: 'Rahul Das',
    role: 'Family Milestone · Guwahati',
    quote: 'Beautiful birthday cake and amazing taste. Highly recommended!',
    cakeOrdered: 'Vanilla Birthday Cake',
    rating: 5,
  },
  {
    id: 'ananya',
    name: 'Ananya Roy',
    role: 'Custom Engagement Order · Guwahati',
    quote: 'The cake looked exactly like the reference photo. Loved it!',
    cakeOrdered: 'Blush Floral Tiered Cake',
    rating: 5,
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Ivory Rose & Drip Two-Tier',
    occasion: 'Anniversary & Milestone Celebration',
    image: '/src/assets/images/hero_luxury_cake_1797176790072.jpg',
    caption: 'Swiss meringue buttercream layered with fresh berries, rose petals, and dark chocolate drip.',
    linkedCakeId: 'blush-floral-wedding',
  },
  {
    id: 'gal-2',
    title: 'Signature Belgian Truffle',
    occasion: 'Chocolate Lovers Favorite',
    image: '/src/assets/images/cake_chocolate_truffle_1797176790377.jpg',
    caption: 'Rich dark chocolate ganache glaze crowned with delicate hand-shaved chocolate curls.',
    linkedCakeId: 'chocolate-truffle',
  },
  {
    id: 'gal-3',
    title: 'Blush Peony Wedding Tier',
    occasion: 'Wedding & Engagement Reception',
    image: '/src/assets/images/cake_wedding_custom_1797176792209.jpg',
    caption: 'Custom two-tier wedding centrepiece with handcrafted sugar peonies and edible gold leaf.',
    linkedCakeId: 'blush-floral-wedding',
  },
  {
    id: 'gal-4',
    title: 'Crimson Red Velvet',
    occasion: 'Romantic Anniversary',
    image: '/src/assets/images/cake_red_velvet_1797176790119.jpg',
    caption: 'Swirled ivory cream cheese frosting over tender cocoa-kissed red velvet layers.',
    linkedCakeId: 'red-velvet',
  },
  {
    id: 'gal-5',
    title: 'Fresh Strawberry Pastel Cream',
    occasion: 'Birthday & Brunch Soirée',
    image: '/src/assets/images/cake_strawberry_cream_1797176790278.jpg',
    caption: 'Pastel pink whipped cream cake topped with glazed fresh strawberries and blossoms.',
    linkedCakeId: 'strawberry-cream',
  },
  {
    id: 'gal-6',
    title: 'Baked Wild Blueberry Cheesecake',
    occasion: 'Gourmet Dessert Table',
    image: '/src/assets/images/cake_blueberry_cheesecake_1797176791620.jpg',
    caption: 'Velvety slow-baked cheesecake finished with glossy wild blueberry compote.',
    linkedCakeId: 'blueberry-cheesecake',
  },
];
