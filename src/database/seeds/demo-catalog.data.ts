export type SeedImageRef = {
  url: string;
  filename: string;
  mime?: string;
};

export type SeedCategoryDef = {
  name: string;
  image: SeedImageRef;
};

export type SeedProductDef = {
  name: string;
  price: number;
  discount: number;
  categoryName: string;
  image: SeedImageRef;
};

const img = (photoId: string, filename: string): SeedImageRef => ({
  url: `https://images.unsplash.com/${photoId}?w=480&q=75&auto=format&fit=crop`,
  filename,
  mime: 'image/jpeg',
});

/** 10 grocery categories with Unsplash images */
export const DEMO_CATEGORIES: SeedCategoryDef[] = [
  {
    name: 'Fresh Fruits',
    image: img('photo-1619566636858-adf3ef46400b', 'fresh-fruits.jpg'),
  },
  {
    name: 'Vegetables',
    image: img('photo-1540420773420-3366772f4999', 'vegetables.jpg'),
  },
  {
    name: 'Dairy & Eggs',
    image: img('photo-1628088062854-d1870b4553da', 'dairy-eggs.jpg'),
  },
  {
    name: 'Bakery',
    image: img('photo-1509440159596-0249088772ff', 'bakery.jpg'),
  },
  {
    name: 'Meat & Poultry',
    image: img('photo-1604503468506-a8da13d82791', 'meat-poultry.jpg'),
  },
  {
    name: 'Beverages',
    image: img('photo-1544145945-f90425340c7e', 'beverages.jpg'),
  },
  {
    name: 'Snacks',
    image: img('photo-1599490659213-e2b9527bd087', 'snacks.jpg'),
  },
  {
    name: 'Spices & Condiments',
    image: img('photo-1596040033229-a9821ebd058d', 'spices.jpg'),
  },
  {
    name: 'Rice & Grains',
    image: img('photo-1586201375761-83865001e31c', 'rice-grains.jpg'),
  },
  {
    name: 'Household',
    image: img('photo-1583947215259-38e31be8751f', 'household.jpg'),
  },
];

/** 30 products (3 per category) with Unsplash images */
export const DEMO_PRODUCTS: SeedProductDef[] = [
  // Fresh Fruits
  {
    name: 'Red Apples 1kg',
    price: 350,
    discount: 10,
    categoryName: 'Fresh Fruits',
    image: img('photo-1560806887-1e4cd0b6cbd6', 'apples.jpg'),
  },
  {
    name: 'Bananas Bundle',
    price: 180,
    discount: 0,
    categoryName: 'Fresh Fruits',
    image: img('photo-1571771894821-ce9b6c11b08e', 'bananas.jpg'),
  },
  {
    name: 'Fresh Strawberries 250g',
    price: 420,
    discount: 15,
    categoryName: 'Fresh Fruits',
    image: img('photo-1464965911861-746a04b4bca6', 'strawberries.jpg'),
  },
  // Vegetables
  {
    name: 'Tomatoes 1kg',
    price: 120,
    discount: 0,
    categoryName: 'Vegetables',
    image: img('photo-1592924357228-91a4daadcfea', 'tomatoes.jpg'),
  },
  {
    name: 'Potatoes 2kg',
    price: 160,
    discount: 5,
    categoryName: 'Vegetables',
    image: img('photo-1518977676601-b53f82aba655', 'potatoes.jpg'),
  },
  {
    name: 'Fresh Coriander Bunch',
    price: 40,
    discount: 0,
    categoryName: 'Vegetables',
    image: img('photo-1512621776951-a57141f2eefd', 'coriander.jpg'),
  },
  // Dairy & Eggs
  {
    name: 'Full Cream Milk 1L',
    price: 280,
    discount: 0,
    categoryName: 'Dairy & Eggs',
    image: img('photo-1563636619-e9143da7973b', 'milk.jpg'),
  },
  {
    name: 'Farm Eggs Dozen',
    price: 320,
    discount: 8,
    categoryName: 'Dairy & Eggs',
    image: img('photo-1586444248902-2f64eddc13df', 'eggs.jpg'),
  },
  {
    name: 'Cheddar Cheese Block 200g',
    price: 550,
    discount: 12,
    categoryName: 'Dairy & Eggs',
    image: img('photo-1486297678162-eb2a19b0a32d', 'cheese.jpg'),
  },
  // Bakery
  {
    name: 'Sourdough Bread Loaf',
    price: 250,
    discount: 0,
    categoryName: 'Bakery',
    image: img('photo-1509440159596-0249088772ff', 'bread.jpg'),
  },
  {
    name: 'Butter Croissants Pack of 4',
    price: 380,
    discount: 10,
    categoryName: 'Bakery',
    image: img('photo-1555507036-ab1f4038808a', 'croissants.jpg'),
  },
  {
    name: 'Chocolate Muffins Pack of 6',
    price: 450,
    discount: 5,
    categoryName: 'Bakery',
    image: img('photo-1607623814075-e51df1bdc82f', 'muffins.jpg'),
  },
  // Meat & Poultry
  {
    name: 'Chicken Breast 1kg',
    price: 890,
    discount: 0,
    categoryName: 'Meat & Poultry',
    image: img('photo-1604503468506-a8da13d82791', 'chicken.jpg'),
  },
  {
    name: 'Beef Mince 500g',
    price: 750,
    discount: 7,
    categoryName: 'Meat & Poultry',
    image: img('photo-1603048588665-791ca8aea617', 'beef.jpg'),
  },
  {
    name: 'Lamb Chops 500g',
    price: 1200,
    discount: 10,
    categoryName: 'Meat & Poultry',
    image: img('photo-1432139509613-5c4255815697', 'lamb.jpg'),
  },
  // Beverages
  {
    name: 'Orange Juice 1L',
    price: 310,
    discount: 0,
    categoryName: 'Beverages',
    image: img('photo-1622483767028-3f66f32aef97', 'orange-juice.jpg'),
  },
  {
    name: 'Sparkling Water 6-Pack',
    price: 480,
    discount: 15,
    categoryName: 'Beverages',
    image: img('photo-1523362628745-0c100150b504', 'sparkling-water.jpg'),
  },
  {
    name: 'Green Tea Bags 50ct',
    price: 420,
    discount: 0,
    categoryName: 'Beverages',
    image: img('photo-1556679343-c7306c1976bc', 'green-tea.jpg'),
  },
  // Snacks
  {
    name: 'Salted Potato Chips 150g',
    price: 150,
    discount: 0,
    categoryName: 'Snacks',
    image: img('photo-1599490659213-e2b9527bd087', 'chips.jpg'),
  },
  {
    name: 'Mixed Nuts 250g',
    price: 650,
    discount: 10,
    categoryName: 'Snacks',
    image: img('photo-1599599810769-bcde5a160d32', 'nuts.jpg'),
  },
  {
    name: 'Dark Chocolate Bar 100g',
    price: 280,
    discount: 5,
    categoryName: 'Snacks',
    image: img('photo-1606313564200-e75d5e30476c', 'chocolate.jpg'),
  },
  // Spices & Condiments
  {
    name: 'Organic Honey 500g',
    price: 890,
    discount: 0,
    categoryName: 'Spices & Condiments',
    image: img('photo-1582793988951-9aed5509eb97', 'honey.jpg'),
  },
  {
    name: 'Turmeric Powder 200g',
    price: 220,
    discount: 0,
    categoryName: 'Spices & Condiments',
    image: img('photo-1596040033229-a9821ebd058d', 'turmeric.jpg'),
  },
  {
    name: 'Extra Virgin Olive Oil 500ml',
    price: 1100,
    discount: 8,
    categoryName: 'Spices & Condiments',
    image: img('photo-1474979266404-7eaacbcd87c5', 'olive-oil.jpg'),
  },
  // Rice & Grains
  {
    name: 'Basmati Rice 5kg',
    price: 1850,
    discount: 10,
    categoryName: 'Rice & Grains',
    image: img('photo-1586201375761-83865001e31c', 'basmati.jpg'),
  },
  {
    name: 'Rolled Oats 1kg',
    price: 480,
    discount: 0,
    categoryName: 'Rice & Grains',
    image: img('photo-1536304993881-ff6e9eefa2a6', 'oats.jpg'),
  },
  {
    name: 'Chickpeas 1kg',
    price: 340,
    discount: 5,
    categoryName: 'Rice & Grains',
    image: img('photo-1615485290382-441e4d049cb5', 'chickpeas.jpg'),
  },
  // Household
  {
    name: 'Dishwashing Liquid 750ml',
    price: 290,
    discount: 0,
    categoryName: 'Household',
    image: img('photo-1563453392212-326f5e854473', 'dish-soap.jpg'),
  },
  {
    name: 'Laundry Detergent 2kg',
    price: 720,
    discount: 12,
    categoryName: 'Household',
    image: img('photo-1583947215259-38e31be8751f', 'detergent.jpg'),
  },
  {
    name: 'Paper Towels 6-Pack',
    price: 560,
    discount: 0,
    categoryName: 'Household',
    image: img('photo-1488459716781-31db52582fe9', 'paper-towels.jpg'),
  },
];

export const DEMO_CUSTOMER = {
  email: 'customer@store.com',
  username: 'customer',
  firstName: 'Ali',
  lastName: 'Hassan',
  phone: '+923001112233',
  password: 'customer123',
};

export const DEMO_PAYMENT_SETTINGS = {
  bankName: 'HBL Habib Bank',
  accountTitle: 'Export Store App',
  accountNumber: '01234567890123',
  iban: 'PK36HABB0000123456789012',
  instructions:
    'Transfer the exact order total and upload the payment screenshot. Use your order number as the reference.',
  easypaisaNumber: '03001234567',
  jazzcashNumber: '03007654321',
  whatsappNumber: '03001234567',
  freeDeliveryEnabled: false,
  deliveryCharge: 150,
  popularProductLimit: 12,
  popularCriteria: 'most_ordered' as const,
};
