// Localized content for the northstars.my static pages.
// Base fields are English; `_ar` / `_ms` fields hold Arabic and Malay.
// Read through pickLocalized() so any missing translation falls back to English.

export const CONTACT = {
  whatsapp: '601157829925',
  whatsappDisplay: '+60 11-5782 9925',
  phone: '60182518164',
  phoneDisplay: '+60 18-251 8164',
  email: 'northstar20251@gmail.com'
};

// Travel consultation (RM 10) — live Stripe Payment Link in the NORTH STAR SERVICES account
// (the same Stripe account used by alyafie.my). Product: "Travel Consultation (30 min)".
export const CONSULTATION = {
  stripeLink: 'https://buy.stripe.com/28EaEZ66Jas5ekwfmMcjS0N',
  productId: 'prod_VtIkbDZeklh0fv',
  priceId: 'price_1UrW9ORGnsR6KcrLGwq2aNer',
  price: '10'
};

const PACKAGE_FEATURES = {
  features: [
    'Domestic flights',
    'Hotels',
    'SIM card',
    'Private driver and tours',
    'Airport meet and greet'
  ],
  features_ar: [
    'رحلات طيران داخلية',
    'الفنادق',
    'بطاقة SIM',
    'سائق خاص وجولات',
    'استقبال في المطار'
  ],
  features_ms: [
    'Penerbangan domestik',
    'Hotel',
    'Kad SIM',
    'Pemandu peribadi dan lawatan',
    'Sambutan di lapangan terbang'
  ]
};

export const PACKAGES = [
  {
    id: 'malaysia-7d6n',
    name: '7 days, 6 nights',
    name_ar: '7 أيام، 6 ليالٍ',
    name_ms: '7 hari, 6 malam',
    route: 'Selangor, Penang, Kuala Lumpur',
    route_ar: 'سيلانجور، بينانغ، كوالالمبور',
    route_ms: 'Selangor, Pulau Pinang, Kuala Lumpur',
    price: '4,900',
    unit: 'for two travellers',
    unit_ar: 'لمسافرين اثنين',
    unit_ms: 'untuk dua pengembara',
    ...PACKAGE_FEATURES
  },
  {
    id: 'malaysia-8d7n',
    name: '8 days, 7 nights',
    name_ar: '8 أيام، 7 ليالٍ',
    name_ms: '8 hari, 7 malam',
    route: 'Selangor, Langkawi, Kuala Lumpur',
    route_ar: 'سيلانجور، لنكاوي، كوالالمبور',
    route_ms: 'Selangor, Langkawi, Kuala Lumpur',
    price: '5,900',
    unit: 'for two travellers',
    unit_ar: 'لمسافرين اثنين',
    unit_ms: 'untuk dua pengembara',
    ...PACKAGE_FEATURES
  },
  {
    id: 'malaysia-10d9n',
    name: '10 days, 9 nights',
    name_ar: '10 أيام، 9 ليالٍ',
    name_ms: '10 hari, 9 malam',
    tag: 'Most inclusive',
    tag_ar: 'الأكثر شمولاً',
    tag_ms: 'Paling lengkap',
    route: 'Selangor, Langkawi, Penang, Kuala Lumpur',
    route_ar: 'سيلانجور، لنكاوي، بينانغ، كوالالمبور',
    route_ms: 'Selangor, Langkawi, Pulau Pinang, Kuala Lumpur',
    price: '7,900',
    unit: 'for two travellers',
    unit_ar: 'لمسافرين اثنين',
    unit_ms: 'untuk dua pengembara',
    ...PACKAGE_FEATURES
  }
];

export const SHORT_TRIPS = [
  {
    id: 'kl-day-tour',
    name: 'Kuala Lumpur day tour',
    name_ar: 'جولة يوم كامل في كوالالمبور',
    name_ms: 'Lawatan sehari Kuala Lumpur',
    tag: 'Best entry price',
    tag_ar: 'أفضل سعر للبداية',
    tag_ms: 'Harga permulaan terbaik',
    route: 'Petronas Towers, Batu Caves, Merdeka Square',
    route_ar: 'أبراج بتروناس، كهوف باتو، ساحة مرديكا',
    route_ms: 'Menara Petronas, Gua Batu, Dataran Merdeka',
    price: '180',
    unit: 'per person',
    unit_ar: 'للشخص',
    unit_ms: 'seorang',
    features: [
      'Private hotel transfers both ways',
      'Arabic-speaking guide',
      'Top city landmarks in 8 hours'
    ],
    features_ar: [
      'توصيل خاص من وإلى الفندق',
      'مرشد يتحدث العربية',
      'أبرز معالم المدينة خلال 8 ساعات'
    ],
    features_ms: [
      'Pemindahan hotel peribadi dua hala',
      'Pemandu berbahasa Arab',
      'Mercu tanda utama bandar dalam 8 jam'
    ]
  },
  {
    id: 'langkawi-escape',
    name: 'Langkawi escape, 3 days',
    name_ar: 'إجازة لنكاوي، 3 أيام',
    name_ms: 'Percutian Langkawi, 3 hari',
    route: 'Langkawi, Penang beach, Sky Bridge',
    route_ar: 'لنكاوي، شاطئ بينانغ، الجسر المعلق',
    route_ms: 'Langkawi, pantai Pulau Pinang, Jambatan Langit',
    price: '1,200',
    unit: 'for two travellers',
    unit_ar: 'لمسافرين اثنين',
    unit_ms: 'untuk dua pengembara',
    features: ['2 nights in a 3-star hotel', 'Private transfers and tours', 'Airport pickup'],
    features_ar: ['ليلتان في فندق 3 نجوم', 'توصيلات وجولات خاصة', 'استقبال من المطار'],
    features_ms: [
      '2 malam di hotel 3 bintang',
      'Pemindahan dan lawatan peribadi',
      'Pengambilan di lapangan terbang'
    ]
  },
  {
    id: 'airport-meet-greet',
    name: 'Airport meet and greet',
    name_ar: 'استقبال في المطار',
    name_ms: 'Sambutan di lapangan terbang',
    route: 'KLIA or KLIA2 to a Kuala Lumpur hotel',
    route_ar: 'من KLIA أو KLIA2 إلى فندق في كوالالمبور',
    route_ms: 'KLIA atau KLIA2 ke hotel di Kuala Lumpur',
    price: '150',
    unit: 'per car',
    unit_ar: 'للسيارة',
    unit_ms: 'setiap kereta',
    features: ['Available 24/7', 'Driver waiting at arrivals', 'Private air-conditioned car'],
    features_ar: ['متاح 24/7', 'السائق بانتظارك في صالة الوصول', 'سيارة خاصة مكيفة'],
    features_ms: ['Tersedia 24/7', 'Pemandu menunggu di ketibaan', 'Kereta peribadi berhawa dingin']
  }
];

export const DESTINATIONS = [
  { name: 'Malaysia', name_ar: 'ماليزيا', name_ms: 'Malaysia' },
  { name: 'Thailand', name_ar: 'تايلاند', name_ms: 'Thailand' },
  { name: 'Indonesia', name_ar: 'إندونيسيا', name_ms: 'Indonesia' },
  { name: 'Singapore', name_ar: 'سنغافورة', name_ms: 'Singapura' },
  { name: 'Turkey', name_ar: 'تركيا', name_ms: 'Turkiye' },
  { name: 'Maldives', name_ar: 'المالديف', name_ms: 'Maldives' },
  { name: 'Sri Lanka', name_ar: 'سريلانكا', name_ms: 'Sri Lanka' },
  { name: 'Vietnam', name_ar: 'فيتنام', name_ms: 'Vietnam' },
  { name: 'Egypt', name_ar: 'مصر', name_ms: 'Mesir' },
  { name: 'China', name_ar: 'الصين', name_ms: 'China' },
  { name: 'United Kingdom', name_ar: 'المملكة المتحدة', name_ms: 'United Kingdom' },
  { name: 'Russia', name_ar: 'روسيا', name_ms: 'Rusia' }
];
