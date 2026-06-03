export const CATEGORY_GROUPS = [
  { label: 'All', value: 'all' },
  { label: 'Tops', value: 'tops' },
  { label: 'Bottoms', value: 'bottoms' },
  { label: 'Footwear', value: 'footwear' },
  { label: 'Accessories', value: 'accessories' },
  { label: 'Outerwear', value: 'outerwear' },
  { label: 'Dresses', value: 'dresses' },
  { label: 'Suits', value: 'suits' },
  { label: 'Activewear', value: 'activewear' },
] as const;

export const CATEGORIES_BY_GROUP: Record<string, string[]> = {
  tops: ['T-Shirt', 'Shirt', 'Blouse', 'Tank Top', 'Polo', 'Sweater', 'Hoodie', 'Crop Top', 'Tube Top'],
  bottoms: ['Jeans', 'Trousers', 'Shorts', 'Skirt', 'Leggings', 'Joggers', 'Cargo Pants', 'Chinos'],
  footwear: ['Sneakers', 'Boots', 'Loafers', 'Heels', 'Sandals', 'Flats', 'Oxford', 'Slip-ons'],
  accessories: ['Belt', 'Watch', 'Sunglasses', 'Hat', 'Bag', 'Scarf', 'Jewelry', 'Tie', 'Wallet'],
  outerwear: ['Jacket', 'Coat', 'Blazer', 'Trench Coat', 'Parka', 'Windbreaker', 'Vest'],
  dresses: ['Casual Dress', 'Maxi Dress', 'Mini Dress', 'Midi Dress', 'Wrap Dress', 'Shirt Dress'],
  suits: ['Business Suit', 'Tuxedo', 'Pantsuit', 'Skirt Suit'],
  activewear: ['Sports Top', 'Sports Shorts', 'Tracksuit', 'Sports Bra', 'Compression Tights'],
};

export const SEASONS = [
  { label: 'All Seasons', value: 'all' },
  { label: 'Spring', value: 'spring', icon: '🌸' },
  { label: 'Summer', value: 'summer', icon: '☀️' },
  { label: 'Autumn', value: 'autumn', icon: '🍂' },
  { label: 'Winter', value: 'winter', icon: '❄️' },
];

export const OCCASIONS = [
  { label: 'Casual', value: 'casual' },
  { label: 'Formal', value: 'formal' },
  { label: 'Business', value: 'business' },
  { label: 'Sport', value: 'sport' },
  { label: 'Party', value: 'party' },
  { label: 'Beach', value: 'beach' },
  { label: 'Travel', value: 'travel' },
];

export const STYLES = [
  { label: 'Classic', value: 'classic' },
  { label: 'Sporty', value: 'sporty' },
  { label: 'Modern', value: 'modern' },
  { label: 'Elegant', value: 'elegant' },
  { label: 'Casual', value: 'casual' },
  { label: 'Bohemian', value: 'bohemian' },
  { label: 'Minimalist', value: 'minimalist' },
  { label: 'Streetwear', value: 'streetwear' },
];

export const CLOTHING_COLORS = [
  { label: 'White', value: 'white', hex: '#FFFFFF' },
  { label: 'Black', value: 'black', hex: '#1A1A1A' },
  { label: 'Gray', value: 'gray', hex: '#9E9E9E' },
  { label: 'Navy', value: 'navy', hex: '#1A237E' },
  { label: 'Blue', value: 'blue', hex: '#2196F3' },
  { label: 'Red', value: 'red', hex: '#F44336' },
  { label: 'Green', value: 'green', hex: '#4CAF50' },
  { label: 'Olive', value: 'olive', hex: '#827717' },
  { label: 'Brown', value: 'brown', hex: '#795548' },
  { label: 'Beige', value: 'beige', hex: '#F5F5DC' },
  { label: 'Yellow', value: 'yellow', hex: '#FFC107' },
  { label: 'Orange', value: 'orange', hex: '#FF9800' },
  { label: 'Pink', value: 'pink', hex: '#E91E63' },
  { label: 'Purple', value: 'purple', hex: '#9C27B0' },
  { label: 'Burgundy', value: 'burgundy', hex: '#880E4F' },
  { label: 'Cream', value: 'cream', hex: '#FFFDE7' },
  { label: 'Teal', value: 'teal', hex: '#009688' },
  { label: 'Camel', value: 'camel', hex: '#C19A6B' },
  { label: 'Multi', value: 'multi', hex: '#FF4081' },
];

export const MATERIALS = [
  'Cotton', 'Polyester', 'Wool', 'Denim', 'Linen', 'Silk', 'Cashmere',
  'Leather', 'Suede', 'Nylon', 'Rayon', 'Spandex', 'Velvet', 'Fleece',
  'Chiffon', 'Canvas', 'Synthetic', 'Blend',
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size'];

export const DAYS_OF_WEEK = [
  { label: 'Mon', fullLabel: 'Monday', value: 'monday', index: 0 },
  { label: 'Tue', fullLabel: 'Tuesday', value: 'tuesday', index: 1 },
  { label: 'Wed', fullLabel: 'Wednesday', value: 'wednesday', index: 2 },
  { label: 'Thu', fullLabel: 'Thursday', value: 'thursday', index: 3 },
  { label: 'Fri', fullLabel: 'Friday', value: 'friday', index: 4 },
  { label: 'Sat', fullLabel: 'Saturday', value: 'saturday', index: 5 },
  { label: 'Sun', fullLabel: 'Sunday', value: 'sunday', index: 6 },
];
