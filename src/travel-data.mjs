// Destination, service and review content for the northstars.my portal.
// Every user-facing string is a { en, ar, ms } triplet; `loc()` in i18n.mjs picks the locale.
// Content is original to North Star Travel and intentionally kept factual and concise.

const L = (en, ar, ms) => ({ en, ar, ms: ms === undefined ? en : ms });

export const COUNTRIES = [
  {
    slug: 'malaysia',
    flag: '🇲🇾',
    name: L('Malaysia', 'ماليزيا', 'Malaysia'),
    short: L(
      'Twin towers, tropical islands and rainforest escapes',
      'برجا التوأم وجزر استوائية وغابات مطيرة',
      'Menara berkembar, pulau tropika dan hutan hujan'
    ),
    summary: L(
      'From the Kuala Lumpur skyline to Langkawi beaches and the tea hills of Cameron Highlands, Malaysia packs cities, islands and rainforest into one easy trip. Domestic flights, private drivers and Arabic-speaking support make it the perfect first stop in Asia.',
      'من أبراج كوالالمبور إلى شواطئ لنكاوي وتلال الشاي في كاميرون هايلاندز، تجمع ماليزيا المدن والجزر والغابات المطيرة في رحلة واحدة سهلة. رحلات داخلية وسائقون خاصون ودعم بالعربية يجعلونها المحطة الأولى المثالية في آسيا.',
      'Dari langit Kuala Lumpur ke pantai Langkawi dan bukit teh Cameron Highlands, Malaysia menggabungkan bandar, pulau dan hutan hujan dalam satu perjalanan mudah.'
    ),
    bestTime: L('All year — dry season Nov–Mar', 'طوال العام — الموسم الجاف من نوفمبر إلى مارس', 'Sepanjang tahun — musim kering Nov–Mar'),
    currency: L('Malaysian Ringgit (MYR)', 'رينغيت ماليزي (MYR)', 'Ringgit Malaysia (MYR)'),
    language: L('Malay & English (Arabic widely understood)', 'الملايوية والإنجليزية (العربية مفهومة على نطاق واسع)', 'Bahasa Melayu & Inggeris'),
    visa: L('Visa-free for GCC citizens up to 90 days', 'إعفاء من التأشيرة لمواطني الخليج حتى 90 يومًا', 'Bebas visa untuk warganegara GCC sehingga 90 hari'),
    cities: [
      { slug: 'kuala-lumpur', name: L('Kuala Lumpur', 'كوالالمبور', 'Kuala Lumpur'), blurb: L('The capital: towers, markets and street food', 'العاصمة: الأبراج والأسواق وطعام الشوارع', 'Ibu negara: menara, pasar dan makanan jalanan') },
      { slug: 'penang', name: L('Penang', 'بينانغ', 'Pulau Pinang'), blurb: L('Heritage streets, beaches and the best food in Malaysia', 'شوارع تراثية وشواطئ وأشهى طعام في ماليزيا', 'Jalan warisan, pantai dan makanan terbaik') },
      { slug: 'langkawi', name: L('Langkawi', 'لنكاوي', 'Langkawi'), blurb: L('Duty-free island with cable car and turquoise sea', 'جزيرة حرة من الرسوم مع تلفريك وبحر فيروزي', 'Pulau bebas cukai dengan kereta kabel') },
      { slug: 'genting-highlands', name: L('Genting Highlands', 'جنتنغ هايلاندز', 'Genting Highlands'), blurb: L('Cool mountain resort and entertainment city', 'منتجع جبلي بارد ومدينة ترفيه', 'Stesen bukit sejuk dan bandar hiburan') },
      { slug: 'malacca', name: L('Malacca', 'ملاكا', 'Melaka'), blurb: L('Colourful UNESCO heritage by the strait', 'تراث يونسكو ملوّن على المضيق', 'Warisan UNESCO berwarna-warni') },
      { slug: 'cameron-highlands', name: L('Cameron Highlands', 'كاميرون هايلاندز', 'Cameron Highlands'), blurb: L('Tea plantations, strawberries and cool air', 'مزارع الشاي والفراولة والهواء البارد', 'Ladang teh, strawberi dan udara sejuk') }
    ],
    attractions: [
      { name: L('Petronas Twin Towers', 'أبراج بتروناس التوأم', 'Menara Berkembar Petronas'), city: 'kuala-lumpur', desc: L('The iconic 452 m towers and KLCC park at their feet.', 'أشهر برجين في العالم بارتفاع 452 مترًا وحديقة KLCC عند أقدامهما.', 'Menara ikonik 452 m dan taman KLCC.') },
      { name: L('Batu Caves', 'كهوف باتو', 'Gua Batu'), city: 'kuala-lumpur', desc: L('Limestone caves with the giant golden Murugan statue.', 'كهوف من الحجر الجيري وتمثال موروغان الذهبي العملاق.', 'Gua batu kapur dengan patung emas Murugan.') },
      { name: L('Langkawi Sky Bridge', 'جسر لنكاوي المعلق', 'Jambatan Langit Langkawi'), city: 'langkawi', desc: L('A curved cable-stayed bridge above the rainforest canopy.', 'جسر منحني معلق فوق مظلة الغابة المطيرة.', 'Jambatan melengkung di atas hutan hujan.') },
      { name: L('Penang Hill', 'تلة بينانغ', 'Bukit Bendera'), city: 'penang', desc: L('Funicular railway to panoramic island views.', 'قطار جبلي مائل إلى إطلالات بانورامية على الجزيرة.', 'Kereta api bukit dengan pemandangan pulau.') },
      { name: L('Merdeka Square', 'ساحة مرديكا', 'Dataran Merdeka'), city: 'kuala-lumpur', desc: L('Colonial landmarks and the Sultan Abdul Samad clock tower.', 'معالم استعمارية وبرج ساعة السلطان عبد الصمد.', 'Mercu tanda kolonial dan menara jam Sultan Abdul Samad.') },
      { name: L('Cameron Highlands tea estates', 'مزارع شاي كاميرون هايلاندز', 'Ladang teh Cameron Highlands'), city: 'cameron-highlands', desc: L('Green hills, tea houses and strawberry farms.', 'تلال خضراء وبيوت شاي ومزارع فراولة.', 'Bukit hijau, rumah teh dan ladang strawberi.') },
      { name: L('Genting SkyWay cable car', 'تلفريك جنتنغ سكاي واي', 'Kereta kabel Genting SkyWay'), city: 'genting-highlands', desc: L('A 3.4 km ride through cool mountain cloud forest.', 'رحلة 3.4 كم عبر غابات جبلية باردة.', 'Perjalanan 3.4 km melalui hutan awan.') },
      { name: L('Jonker Street', 'شارع جونكر', 'Jalan Jonker'), city: 'malacca', desc: L('Night market of antiques, crafts and street food.', 'سوق ليلي للتحف والحرف وطعام الشوارع.', 'Pasar malam barang antik dan makanan.') }
    ],
    hotels: [
      { name: L('Traders Hotel Kuala Lumpur', 'فندق تريدرز كوالالمبور', 'Traders Hotel Kuala Lumpur'), city: 'kuala-lumpur', stars: 5, area: L('KLCC — tower views', 'KLCC — إطلالة على الأبراج', 'KLCC — pemandangan menara') },
      { name: L('Grand Millennium Kuala Lumpur', 'فندق غراند ميلينيوم كوالالمبور', 'Grand Millennium Kuala Lumpur'), city: 'kuala-lumpur', stars: 5, area: L('Bukit Bintang', 'بوكيت بينتانغ', 'Bukit Bintang') },
      { name: L('Berjaya Langkawi Resort', 'منتجع بيرجايا لنكاوي', 'Berjaya Langkawi Resort'), city: 'langkawi', stars: 5, area: L('Rainforest beachfront', 'على الشاطئ وسط الغابة', 'Pantai hutan hujan') },
      { name: L('Eastern & Oriental Hotel', 'فندق إيسترن آند أورينتال', 'Eastern & Oriental Hotel'), city: 'penang', stars: 5, area: L('Heritage seafront', 'الواجهة البحرية التراثية', 'Tepi laut warisan') },
      { name: L('Resorts World Genting', 'منتجع ريزورتس وورلد جنتنغ', 'Resorts World Genting'), city: 'genting-highlands', stars: 4, area: L('Hilltop resort', 'منتجع على قمة التل', 'Stesen bukit') }
    ],
    restaurants: [
      { name: L('Bijan Bar & Restaurant', 'مطعم بيجان', 'Bijan Bar & Restaurant'), city: 'kuala-lumpur', cuisine: L('Traditional Malay', 'ماليزي تقليدي', 'Melayu tradisional') },
      { name: L('Nasi Kandar Pelita', 'ناسي كاندر بيليتا', 'Nasi Kandar Pelita'), city: 'kuala-lumpur', cuisine: L('Indian Muslim · 24h', 'هندي مسلم · 24 ساعة', 'India Muslim · 24j') },
      { name: L('Telaga Seafood', 'تيلاكا سي فود', 'Telaga Seafood'), city: 'langkawi', cuisine: L('Seafood', 'مأكولات بحرية', 'Makanan laut') },
      { name: L('Gurney Drive Hawker Centre', 'مركز غرني درايف للطعام الشعبي', 'Pusat Penjaja Gurney Drive'), city: 'penang', cuisine: L('Street food', 'طعام الشوارع', 'Makanan jalanan') }
    ],
    malls: [
      { name: L('Suria KLCC', 'سوريا KLCC', 'Suria KLCC'), city: 'kuala-lumpur' },
      { name: L('Pavilion Kuala Lumpur', 'بافيليون كوالالمبور', 'Pavilion Kuala Lumpur'), city: 'kuala-lumpur' },
      { name: L('Gurney Plaza', 'غورني بلازا', 'Gurney Plaza'), city: 'penang' },
      { name: L('Langkawi Fair Shopping Mall', 'لنكاوي فير مول', 'Langkawi Fair Shopping Mall'), city: 'langkawi' }
    ],
    weather: [
      { city: 'kuala-lumpur', high: '32°C', low: '24°C', note: L('Hot and humid all year; showers in the afternoon.', 'حار ورطب طوال العام مع زخات بعد الظهر.', 'Panas dan lembap sepanjang tahun.') },
      { city: 'langkawi', high: '31°C', low: '24°C', note: L('Driest December to March.', 'أكثر جفافًا من ديسمبر إلى مارس.', 'Paling kering Disember–Mac.') },
      { city: 'cameron-highlands', high: '22°C', low: '15°C', note: L('Cool mountain air — bring a jacket.', 'هواء جبلي بارد — أحضر معطفًا.', 'Udara sejuk — bawa jaket.') }
    ],
    offers: []
  },
  {
    slug: 'thailand',
    flag: '🇹🇭',
    name: L('Thailand', 'تايلاند', 'Thailand'),
    short: L('Temples, floating markets and island beaches', 'المعابد والأسواق العائمة وشواطئ الجزر', 'Kuil, pasar terapung dan pantai pulau'),
    summary: L(
      'Bangkok’s temples and markets, Phuket’s beaches and Chiang Mai’s mountain air make Thailand a versatile destination for families, couples and shopping trips.',
      'معابد وأسواق بانكوك وشواطئ فوكيت وهواء شيانغ ماي الجبلي تجعل تايلاند وجهة متكاملة للعائلات والأزواج ورحلات التسوق.',
      'Kuil dan pasar Bangkok, pantai Phuket dan udara sejuk Chiang Mai menjadikan Thailand destinasi serba boleh.'
    ),
    bestTime: L('Nov–Feb (cool and dry)', 'نوفمبر–فبراير (بارد وجاف)', 'Nov–Feb (sejuk dan kering)'),
    currency: L('Thai Baht (THB)', 'بات تايلاندي (THB)', 'Baht Thai (THB)'),
    language: L('Thai (English widely spoken)', 'التايلاندية (الإنجليزية واسعة الانتشار)', 'Thai (Inggeris meluas)'),
    visa: L('Visa-free for many nationalities up to 60 days', 'إعفاء من التأشيرة لكثير من الجنسيات حتى 60 يومًا', 'Bebas visa sehingga 60 hari'),
    cities: [
      { slug: 'bangkok', name: L('Bangkok', 'بانكوك', 'Bangkok'), blurb: L('Palaces, temples and riverside nightlife', 'القصور والمعابد والحياة الليلية على النهر', 'Istana, kuil dan kehidupan malam') },
      { slug: 'phuket', name: L('Phuket', 'فوكيت', 'Phuket'), blurb: L('Thailand’s largest island and beach hub', 'أكبر جزر تايلاند ومركز الشواطئ', 'Pulau terbesar Thailand') },
      { slug: 'chiang-mai', name: L('Chiang Mai', 'شيانغ ماي', 'Chiang Mai'), blurb: L('Old town temples and cool mountains', 'معابد البلدة القديمة والجبال الباردة', 'Kuil bandar lama dan gunung sejuk') },
      { slug: 'krabi', name: L('Krabi', 'كرابي', 'Krabi'), blurb: L('Limestone cliffs and island hopping', 'منحدرات جيرية وتنقل بين الجزر', 'Tebing batu kapur dan pulau') }
    ],
    attractions: [
      { name: L('Grand Palace', 'القصر الكبير', 'Istana Besar'), city: 'bangkok', desc: L('The royal palace and Emerald Buddha temple.', 'القصر الملكي ومعبد بوذا الزمردي.', 'Istana diraja dan kuil Buddha Zamrud.') },
      { name: L('Wat Arun', 'معبد وات أرون', 'Wat Arun'), city: 'bangkok', desc: L('Riverside temple of dawn.', 'معبد الفجر على ضفاف النهر.', 'Kuil fajar di tepi sungai.') },
      { name: L('Phi Phi Islands', 'جزر بي بي', 'Pulau Phi Phi'), city: 'krabi', desc: L('Turquoise water and dramatic limestone cliffs.', 'مياه فيروزية ومنحدرات جيرية خلابة.', 'Air biru jernih dan tebing batu kapur.') },
      { name: L('Doi Suthep', 'معبد دوي سوتيب', 'Doi Suthep'), city: 'chiang-mai', desc: L('Golden mountain temple overlooking the city.', 'معبد ذهبي على الجبل يطل على المدينة.', 'Kuil emas di gunung menghadap bandar.') }
    ],
    hotels: [
      { name: L('Shangri-La Bangkok', 'فندق شنغريلا بانكوك', 'Shangri-La Bangkok'), city: 'bangkok', stars: 5, area: L('Riverside', 'على النهر', 'Tepi sungai') },
      { name: L('Amari Phuket', 'أماري فوكيت', 'Amari Phuket'), city: 'phuket', stars: 4, area: L('Patong Bay', 'خليج باتونغ', 'Teluk Patong') },
      { name: L('U Chiang Mai', 'يو شيانغ ماي', 'U Chiang Mai'), city: 'chiang-mai', stars: 4, area: L('Old town', 'البلدة القديمة', 'Bandar lama') }
    ],
    restaurants: [
      { name: L('Thip Samai', 'تيب ساماي', 'Thip Samai'), city: 'bangkok', cuisine: L('Pad Thai', 'باد تاي', 'Pad Thai') },
      { name: L('Kan Eang @ Pier', 'كان إينغ @ بيير', 'Kan Eang @ Pier'), city: 'phuket', cuisine: L('Seafood', 'مأكولات بحرية', 'Makanan laut') }
    ],
    malls: [
      { name: L('ICONSIAM', 'آيكون سيام', 'ICONSIAM'), city: 'bangkok' },
      { name: L('Central Phuket', 'سنترال فوكيت', 'Central Phuket'), city: 'phuket' }
    ],
    weather: [
      { city: 'bangkok', high: '33°C', low: '25°C', note: L('Hot all year; coolest in December.', 'حار طوال العام وأبرد في ديسمبر.', 'Panas sepanjang tahun.') },
      { city: 'phuket', high: '32°C', low: '25°C', note: L('Best from November to April.', 'الأفضل من نوفمبر إلى أبريل.', 'Terbaik November–April.') }
    ],
    offers: [
      { title: L('Bangkok & Pattaya — 4 nights', 'بانكوك وباتايا — 4 ليالٍ', 'Bangkok & Pattaya — 4 malam'), days: 5, nights: 4, price: '2,900', includes: L('4-star hotels, private transfers, city tours, airport pickup', 'فنادق 4 نجوم، توصيلات خاصة، جولات المدينة، استقبال المطار', 'Hotel 4 bintang, pemindahan peribadi, lawatan bandar') },
      { title: L('Phuket island escape — 3 nights', 'إجازة جزيرة فوكيت — 3 ليالٍ', 'Percutian Pulau Phuket — 3 malam'), days: 4, nights: 3, price: '2,300', includes: L('Beachfront hotel, Phi Phi day trip, transfers', 'فندق على الشاطئ، رحلة بي بي يوم كامل، توصيلات', 'Hotel tepi pantai, lawatan Phi Phi, pemindahan') }
    ]
  },
  {
    slug: 'indonesia',
    flag: '🇮🇩',
    name: L('Indonesia', 'إندونيسيا', 'Indonesia'),
    short: L('Bali temples, volcano views and Jakarta shopping', 'معابد بالي وإطلالات البراكين وتسوق جاكرتا', 'Kuil Bali, pemandangan gunung dan membeli-belah Jakarta'),
    summary: L(
      'Bali’s rice terraces and beaches, Bandung’s cool hills and Jakarta’s malls are all a short flight from Kuala Lumpur — ideal for a relaxed second leg of your Asian holiday.',
      'مدرجات الأرز والشواطئ في بالي وتلال باندونج الباردة ومولات جاكرتا كلها على بعد رحلة قصيرة من كوالالمبور — مثالية لجزء ثانٍ هادئ من عطلتك الآسيوية.',
      'Teres padi dan pantai Bali, bukit sejuk Bandung dan pusat beli-belah Jakarta hanya penerbangan singkat dari Kuala Lumpur.'
    ),
    bestTime: L('Apr–Oct (dry season)', 'أبريل–أكتوبر (الموسم الجاف)', 'Apr–Okt (musim kering)'),
    currency: L('Indonesian Rupiah (IDR)', 'روبية إندونيسية (IDR)', 'Rupiah Indonesia (IDR)'),
    language: L('Indonesian (English in tourist areas)', 'الإندونيسية (الإنجليزية في المناطق السياحية)', 'Bahasa Indonesia'),
    visa: L('Visa on arrival for GCC citizens', 'تأشيرة عند الوصول لمواطني الخليج', 'Visa semasa ketibaan untuk warganegara GCC'),
    cities: [
      { slug: 'bali', name: L('Bali', 'بالي', 'Bali'), blurb: L('Beaches, temples and rice terraces', 'شواطئ ومعابد ومدرجات أرز', 'Pantai, kuil dan teres padi') },
      { slug: 'jakarta', name: L('Jakarta', 'جاكرتا', 'Jakarta'), blurb: L('The capital’s malls and old town', 'مولات العاصمة ومدينتها القديمة', 'Pusat beli-belah dan bandar lama') },
      { slug: 'bandung', name: L('Bandung', 'باندونج', 'Bandung'), blurb: L('Cool highland city and factory outlets', 'مدينة مرتفعة باردة ومنافذ المصانع', 'Bandar tanah tinggi dan outlet kilang') },
      { slug: 'lombok', name: L('Lombok', 'لومبوك', 'Lombok'), blurb: L('Quiet beaches and Mount Rinjani', 'شواطئ هادئة وجبل رينجاني', 'Pantai tenang dan Gunung Rinjani') }
    ],
    attractions: [
      { name: L('Tanah Lot Temple', 'معبد تانا لوت', 'Kuil Tanah Lot'), city: 'bali', desc: L('Sea temple on a rock at sunset.', 'معبد بحري على صخرة عند الغروب.', 'Kuil laut di atas batu ketika matahari terbenam.') },
      { name: L('Ubud Rice Terraces', 'مدرجات أرز أوبود', 'Teres Padi Ubud'), city: 'bali', desc: L('Lush green valleys and the Monkey Forest.', 'وديان خضراء وغابة القرود.', 'Lembah hijau dan Hutan Monyet.') },
      { name: L('Borobudur', 'بوروبودور', 'Borobudur'), city: 'jakarta', desc: L('The world’s largest Buddhist temple.', 'أكبر معبد بوذي في العالم.', 'Kuil Buddha terbesar di dunia.') },
      { name: L('Tangkuban Perahu', 'بركان تانغكوبان بيراهو', 'Tangkuban Perahu'), city: 'bandung', desc: L('Drive-in volcano crater near Bandung.', 'فوهة بركان يمكن الوصول إليها بالسيارة قرب باندونج.', 'Kawah gunung berapi berhampiran Bandung.') }
    ],
    hotels: [
      { name: L('Padma Resort Ubud', 'منتجع بادما أوبود', 'Padma Resort Ubud'), city: 'bali', stars: 5, area: L('Ubud jungle', 'غابة أوبود', 'Hutan Ubud') },
      { name: L('The Ritz-Carlton Jakarta', 'ريتز كارلتون جاكرتا', 'The Ritz-Carlton Jakarta'), city: 'jakarta', stars: 5, area: L('Mega Kuningan', 'ميغا كونينغان', 'Mega Kuningan') },
      { name: L('Sheraton Bandung', 'شيراتون باندونج', 'Sheraton Bandung'), city: 'bandung', stars: 5, area: L('Dago hills', 'تلال داغو', 'Bukit Dago') }
    ],
    restaurants: [
      { name: L('Locavore', 'لوكافور', 'Locavore'), city: 'bali', cuisine: L('Modern Indonesian', 'إندونيسي عصري', 'Indonesia moden') },
      { name: L('Sate Khas Senayan', 'ساتيه خص سنايان', 'Sate Khas Senayan'), city: 'jakarta', cuisine: L('Satay & local dishes', 'ساتيه وأطباق محلية', 'Sate & hidangan tempatan') }
    ],
    malls: [
      { name: L('Grand Indonesia', 'غراند إندونيسيا', 'Grand Indonesia'), city: 'jakarta' },
      { name: L('Beachwalk Bali', 'بيتش ووك بالي', 'Beachwalk Bali'), city: 'bali' }
    ],
    weather: [
      { city: 'bali', high: '31°C', low: '24°C', note: L('Dry and sunny April to October.', 'جاف ومشمس من أبريل إلى أكتوبر.', 'Kering dan cerah April–Oktober.') },
      { city: 'jakarta', high: '32°C', low: '25°C', note: L('Rainy season December to March.', 'موسم الأمطار من ديسمبر إلى مارس.', 'Musim hujan Disember–Mac.') }
    ],
    offers: [
      { title: L('Bali & Ubud — 4 nights', 'بالي وأوبود — 4 ليالٍ', 'Bali & Ubud — 4 malam'), days: 5, nights: 4, price: '2,600', includes: L('Private driver, 4-star hotel, Tanah Lot & Ubud tours', 'سائق خاص، فندق 4 نجوم، جولات تانا لوت وأوبود', 'Pemandu peribadi, hotel 4 bintang, lawatan') }
    ]
  },
  {
    slug: 'singapore',
    flag: '🇸🇬',
    name: L('Singapore', 'سنغافورة', 'Singapura'),
    short: L('Marina Bay, Sentosa and world-class family fun', 'مارينا باي وسنتوسا ومرح عائلي عالمي المستوى', 'Marina Bay, Sentosa dan keseronokan keluarga'),
    summary: L(
      'A compact city-state with iconic Marina Bay views, Sentosa theme parks and some of Asia’s best shopping — easy to visit on its own or combined with Malaysia.',
      'دولة مدينة مدمجة بإطلالات مارينا باي الشهيرة ومتنزهات سنتوسا وأفضل أماكن التسوق في آسيا — سهلة الزيارة منفردة أو مع ماليزيا.',
      'Negara kota padat dengan pemandangan Marina Bay, taman tema Sentosa dan membeli-belah terbaik Asia.'
    ),
    bestTime: L('Feb–Apr (less rain)', 'فبراير–أبريل (أمطار أقل)', 'Feb–Apr (kurang hujan)'),
    currency: L('Singapore Dollar (SGD)', 'دولار سنغافوري (SGD)', 'Dolar Singapura (SGD)'),
    language: L('English, Malay, Mandarin, Tamil', 'الإنجليزية، الملايوية، الصينية، التاميلية', 'Inggeris, Melayu, Mandarin, Tamil'),
    visa: L('Visa-free for GCC citizens up to 30 days', 'إعفاء من التأشيرة لمواطني الخليج حتى 30 يومًا', 'Bebas visa sehingga 30 hari'),
    cities: [
      { slug: 'singapore', name: L('Singapore', 'سنغافورة', 'Singapura'), blurb: L('Marina Bay, Orchard Road and Sentosa', 'مارينا باي وأورشارد رود وسنتوسا', 'Marina Bay, Orchard Road dan Sentosa') }
    ],
    attractions: [
      { name: L('Gardens by the Bay', 'حدائق الخليج', 'Gardens by the Bay'), city: 'singapore', desc: L('Supertrees and climate-controlled conservatories.', 'أشجار عملاقة وبيوت محمية بمناخ متحكم به.', 'Supertree dan konservatori iklim.') },
      { name: L('Marina Bay Sands SkyPark', 'سكاي بارك مارينا باي ساندز', 'Marina Bay Sands SkyPark'), city: 'singapore', desc: L('Observation deck above the famous infinity pool.', 'منصة مشاهدة فوق المسبح الشهير.', 'Dek pemerhatian di atas kolam infiniti.') },
      { name: L('Sentosa Island', 'جزيرة سنتوسا', 'Pulau Sentosa'), city: 'singapore', desc: L('Beaches, Universal Studios and family attractions.', 'شواطئ ويونيفرسال ستوديوز ومناطق جذب عائلية.', 'Pantai, Universal Studios dan tarikan keluarga.') },
      { name: L('Merlion Park', 'حديقة الميرليون', 'Taman Merlion'), city: 'singapore', desc: L('The classic waterfront photo stop.', 'محطة التصوير الكلاسيكية على الواجهة المائية.', 'Tempat bergambar klasik tepi laut.') }
    ],
    hotels: [
      { name: L('Marina Bay Sands', 'مارينا باي ساندز', 'Marina Bay Sands'), city: 'singapore', stars: 5, area: L('Marina Bay', 'مارينا باي', 'Marina Bay') },
      { name: L('Shangri-La Singapore', 'شنغريلا سنغافورة', 'Shangri-La Singapore'), city: 'singapore', stars: 5, area: L('Orchard Road', 'أورشارد رود', 'Orchard Road') }
    ],
    restaurants: [
      { name: L('Lau Pa Sat hawker market', 'سوق لاي با سات', 'Pasar Lau Pa Sat'), city: 'singapore', cuisine: L('Local hawker food', 'طعام شعبي محلي', 'Makanan tempatan') },
      { name: L('Zam Zam', 'زم زم', 'Zam Zam'), city: 'singapore', cuisine: L('Indian Muslim', 'هندي مسلم', 'India Muslim') }
    ],
    malls: [
      { name: L('ION Orchard', 'آيون أورشارد', 'ION Orchard'), city: 'singapore' },
      { name: L('VivoCity', 'فيفو سيتي', 'VivoCity'), city: 'singapore' }
    ],
    weather: [
      { city: 'singapore', high: '31°C', low: '25°C', note: L('Warm and humid with tropical showers.', 'دافئ ورطب مع زخات استوائية.', 'Hangat dan lembap dengan hujan tropika.') }
    ],
    offers: [
      { title: L('Singapore city break — 3 nights', 'إجازة مدينة سنغافورة — 3 ليالٍ', 'Percutian bandar Singapura — 3 malam'), days: 4, nights: 3, price: '2,800', includes: L('4-star hotel, airport transfers, Sentosa & city tour', 'فندق 4 نجوم، توصيل المطار، سنتوسا وجولة المدينة', 'Hotel 4 bintang, pemindahan lapangan terbang, lawatan') }
    ]
  },
  {
    slug: 'turkey',
    flag: '🇹🇷',
    name: L('Turkey', 'تركيا', 'Turkiye'),
    short: L('Istanbul bazaars, Cappadocia balloons and Antalya beaches', 'أسواق إسطنبول ومناطيد كابادوكيا وشواطئ أنطاليا', 'Bazar Istanbul, belon Cappadocia dan pantai Antalya'),
    summary: L(
      'Where Europe meets Asia: Ottoman mosques and bazaars in Istanbul, fairy chimneys and hot-air balloons in Cappadocia, and Mediterranean beaches along the Turkish Riviera.',
      'حيث تلتقي أوروبا بآسيا: مساجد وأسواق عثمانية في إسطنبول ومداخن جنيات ومناطيد في كابادوكيا وشواطئ متوسطية على الريفييرا التركية.',
      'Tempat Eropah bertemu Asia: masjid dan bazar Uthmaniyyah di Istanbul, Cappadocia dan pantai Mediterranean.'
    ),
    bestTime: L('Apr–May & Sep–Oct', 'أبريل–مايو وسبتمبر–أكتوبر', 'Apr–Mei & Sep–Okt'),
    currency: L('Turkish Lira (TRY)', 'ليرة تركية (TRY)', 'Lira Turkiye (TRY)'),
    language: L('Turkish (English in tourist areas)', 'التركية (الإنجليزية في المناطق السياحية)', 'Turki'),
    visa: L('Visa required for some; e-visa available', 'التأشيرة مطلوبة لبعض الجنسيات؛ التأشيرة الإلكترونية متاحة', 'Visa diperlukan untuk sesetengah negara'),
    cities: [
      { slug: 'istanbul', name: L('Istanbul', 'إسطنبول', 'Istanbul'), blurb: L('Mosques, bazaars and the Bosphorus', 'المساجد والأسواق ومضيق البوسفور', 'Masjid, bazar dan Bosphorus') },
      { slug: 'cappadocia', name: L('Cappadocia', 'كابادوكيا', 'Cappadocia'), blurb: L('Fairy chimneys and balloon flights', 'مداخن الجنيات ورحلات المناطيد', 'Ceri dongeng dan belon udara') },
      { slug: 'antalya', name: L('Antalya', 'أنطاليا', 'Antalya'), blurb: L('Turquoise Mediterranean coast', 'ساحل البحر المتوسط الفيروزي', 'Pantai Mediterranean') },
      { slug: 'trabzon', name: L('Trabzon', 'طرابزون', 'Trabzon'), blurb: L('Green valleys and Uzungöl lake', 'وديان خضراء وبحيرة أوزونغول', 'Lembah hijau dan tasik Uzungol') }
    ],
    attractions: [
      { name: L('Hagia Sophia', 'آيا صوفيا', 'Hagia Sophia'), city: 'istanbul', desc: L('Byzantine masterpiece and mosque by the Blue Mosque.', 'تحفة بيزنطية ومسجد بجوار المسجد الأزرق.', 'Mahakarya Byzantine dan masjid.') },
      { name: L('Grand Bazaar', 'السوق الكبير', 'Grand Bazaar'), city: 'istanbul', desc: L('Thousands of shops for carpets, spices and gifts.', 'آلاف المحلات للسجاد والبهارات والهدايا.', 'Beribu kedai permaidani dan rempah.') },
      { name: L('Cappadocia balloon flight', 'رحلة مناطيد كابادوكيا', 'Penerbangan belon Cappadocia'), city: 'cappadocia', desc: L('Sunrise over the fairy chimneys.', 'شروق الشمس فوق مداخن الجنيات.', 'Matahari terbit di atas ceri dongeng.') },
      { name: L('Uzungöl Lake', 'بحيرة أوزونغول', 'Tasik Uzungol'), city: 'trabzon', desc: L('Alpine lake surrounded by forest and tea farms.', 'بحيرة جبلية تحيط بها الغابات ومزارع الشاي.', 'Tasik alp diselaputi hutan dan ladang teh.') }
    ],
    hotels: [
      { name: L('Sultanahmet Palace Hotel', 'فندق سلطان أحمد بالاس', 'Sultanahmet Palace Hotel'), city: 'istanbul', stars: 4, area: L('Old city', 'المدينة القديمة', 'Bandar lama') },
      { name: L('Cappadocia Cave Suites', 'أجنحة كهوف كابادوكيا', 'Cappadocia Cave Suites'), city: 'cappadocia', stars: 4, area: L('Göreme', 'غوريمي', 'Goreme') },
      { name: L('Rixos Downtown Antalya', 'ريكسوس داون تاون أنطاليا', 'Rixos Downtown Antalya'), city: 'antalya', stars: 5, area: L('City centre', 'وسط المدينة', 'Pusat bandar') }
    ],
    restaurants: [
      { name: L('Hafiz Mustafa 1864', 'حافظ مصطفى 1864', 'Hafiz Mustafa 1864'), city: 'istanbul', cuisine: L('Turkish sweets', 'حلويات تركية', 'Manisan Turki') },
      { name: L('Seten Restaurant', 'مطعم سيتن', 'Seten Restaurant'), city: 'cappadocia', cuisine: L('Anatolian', 'أناضولي', 'Anatolia') }
    ],
    malls: [
      { name: L('İstinye Park', 'إستيني بارك', 'Istinye Park'), city: 'istanbul' },
      { name: L('TerraCity Antalya', 'تيراسيتي أنطاليا', 'TerraCity Antalya'), city: 'antalya' }
    ],
    weather: [
      { city: 'istanbul', high: '29°C', low: '20°C', note: L('Warm summers, cool winters; best in spring.', 'صيف دافئ وشتاء بارد؛ الأفضل في الربيع.', 'Musim panas hangat, musim sejuk sejuk.') },
      { city: 'antalya', high: '33°C', low: '24°C', note: L('Long sunny season from May to October.', 'موسم مشمس طويل من مايو إلى أكتوبر.', 'Musim cerah Mei–Oktober.') }
    ],
    offers: [
      { title: L('Istanbul & Cappadocia — 5 nights', 'إسطنبول وكابادوكيا — 5 ليالٍ', 'Istanbul & Cappadocia — 5 malam'), days: 6, nights: 5, price: '3,900', includes: L('4-star hotels, domestic flight, guided tours, transfers', 'فنادق 4 نجوم، رحلة داخلية، جولات، توصيلات', 'Hotel 4 bintang, penerbangan domestik, lawatan') }
    ]
  },
  {
    slug: 'maldives',
    flag: '🇲🇻',
    name: L('Maldives', 'المالديف', 'Maldives'),
    short: L('Overwater villas and coral reef escapes', 'فيلات فوق الماء وإجازات الشعاب المرجانية', 'Vila atas air dan terumbu karang'),
    summary: L(
      'Barely a 90-minute flight from Kuala Lumpur, the Maldives is the classic honeymoon and luxury escape: overwater villas, turquoise lagoons and island resorts.',
      'على بعد رحلة طيران لا تتجاوز 90 دقيقة من كوالالمبور، المالديف هي إجازة شهر العسل والفخامة الكلاسيكية: فيلات فوق الماء وشعاب فيروزية ومنتجعات جزر.',
      'Hanya 90 minit penerbangan dari Kuala Lumpur, Maldives ialah percutian bulan madu dan mewah klasik.'
    ),
    bestTime: L('Nov–Apr (dry season)', 'نوفمبر–أبريل (الموسم الجاف)', 'Nov–Apr (musim kering)'),
    currency: L('US Dollar / MVR', 'دولار أمريكي / روفيا', 'Dolar AS / MVR'),
    language: L('Dhivehi & English', 'الديفيهي والإنجليزية', 'Dhivehi & Inggeris'),
    visa: L('Free 30-day visa on arrival', 'تأشيرة مجانية 30 يومًا عند الوصول', 'Visa percuma 30 hari semasa ketibaan'),
    cities: [
      { slug: 'male', name: L('Malé', 'ماليه', 'Male'), blurb: L('The capital and gateway to the atolls', 'العاصمة وبوابة الأتولات', 'Ibu negara dan pintu masuk atol') },
      { slug: 'maafushi', name: L('Maafushi', 'مافوشي', 'Maafushi'), blurb: L('Local island with value guesthouses and beaches', 'جزيرة محلية ببيوت ضيافة وشواطئ اقتصادية', 'Pulau tempatan dengan rumah tetamu') },
      { slug: 'ari-atoll', name: L('Ari Atoll', 'آري أتول', 'Ari Atoll'), blurb: L('Whale sharks and luxury resorts', 'أسماك قرش الحوت والمنتجعات الفاخرة', 'Ikan yu paus dan resort mewah') }
    ],
    attractions: [
      { name: L('Banana Reef', 'شعب الموز', 'Banana Reef'), city: 'male', desc: L('One of the most famous dive sites in the Maldives.', 'أحد أشهر مواقع الغوص في المالديف.', 'Salah satu tapak menyelam paling terkenal.') },
      { name: L('Maafushi beach', 'شاطئ مافوشي', 'Pantai Maafushi'), city: 'maafushi', desc: L('White sand and water sports on a local island.', 'رمال بيضاء ورياضات مائية في جزيرة محلية.', 'Pasir putih dan sukan air di pulau tempatan.') },
      { name: L('Whale shark snorkelling', 'الغطس مع قرش الحوت', 'Snorkeling ikan yu paus'), city: 'ari-atoll', desc: L('Swim beside whale sharks in season.', 'اسبح بجانب أسماك قرش الحوت في موسمها.', 'Berenang bersama ikan yu paus.') }
    ],
    hotels: [
      { name: L('Sun Siyam Iru Fushi', 'صن سيام إيرو فوشي', 'Sun Siyam Iru Fushi'), city: 'male', stars: 5, area: L('Private island resort', 'منتجع جزيرة خاصة', 'Resort pulau persendirian') },
      { name: L('Kaani Grand Seaview', 'كاني غراند سيفيو', 'Kaani Grand Seaview'), city: 'maafushi', stars: 4, area: L('Beachfront guesthouse', 'بيت ضيافة على الشاطئ', 'Rumah tetamu tepi pantai') }
    ],
    restaurants: [
      { name: L('Rehendhi Restaurant', 'مطعم ريهيندي', 'Rehendhi Restaurant'), city: 'maafushi', cuisine: L('Maldivian & international', 'مالديفي وعالمي', 'Maldivian & antarabangsa') }
    ],
    malls: [],
    weather: [
      { city: 'male', high: '31°C', low: '26°C', note: L('Warm all year; dry season Nov–Apr.', 'دافئ طوال العام؛ الموسم الجاف نوفمبر–أبريل.', 'Hangat sepanjang tahun; kering Nov–Apr.') }
    ],
    offers: [
      { title: L('Maldives island escape — 4 nights', 'إجازة جزر المالديف — 4 ليالٍ', 'Percutian pulau Maldives — 4 malam'), days: 5, nights: 4, price: '5,800', includes: L('Resort stay, seaplane/ferry transfers, breakfast, snorkelling', 'إقامة منتجع، توصيل بالطائرة المائية/العبارة، إفطار، غطس', 'Penginapan resort, pemindahan, sarapan, snorkeling') }
    ]
  },
  {
    slug: 'sri-lanka',
    flag: '🇱🇰',
    name: L('Sri Lanka', 'سريلانكا', 'Sri Lanka'),
    short: L('Tea hills, ancient temples and wildlife safaris', 'تلال الشاي والمعابد القديمة وسفاري الحياة البرية', 'Bukit teh, kuil purba dan safari hidupan liar'),
    summary: L(
      'Kandy’s Temple of the Tooth, the green hills of Nuwara Eliya and the beaches of Bentota make Sri Lanka a compact island of culture, nature and relaxation.',
      'معبد السن في كاندي وتلال نوراليا الخضراء وشواطئ بنتوتة تجعل سريلانكا جزيرة مدمجة تجمع الثقافة والطبيعة والاسترخاء.',
      'Kuil Gigi Suci di Kandy, bukit hijau Nuwara Eliya dan pantai Bentota menjadikan Sri Lanka pulau budaya dan alam semula jadi.'
    ),
    bestTime: L('Dec–Mar (west coast & south)', 'ديسمبر–مارس (الساحل الغربي والجنوب)', 'Dis–Mac (pantai barat & selatan)'),
    currency: L('Sri Lankan Rupee (LKR)', 'روبية سريلانكية (LKR)', 'Rupee Sri Lanka (LKR)'),
    language: L('Sinhala, Tamil & English', 'السنهالية والتاميلية والإنجليزية', 'Sinhala, Tamil & Inggeris'),
    visa: L('ETA required — we can help you apply', 'مطلوب تصريح سفر إلكتروني — نساعدك في التقديم', 'ETA diperlukan — kami boleh bantu mohon'),
    cities: [
      { slug: 'colombo', name: L('Colombo', 'كولومبو', 'Colombo'), blurb: L('Capital’s markets and seaside promenade', 'أسواق العاصمة وممشى الواجهة البحرية', 'Pasar ibu negara dan promenade laut') },
      { slug: 'kandy', name: L('Kandy', 'كاندي', 'Kandy'), blurb: L('Temple of the Tooth and hill-country views', 'معبد السن وإطلالات البلاد الجبلية', 'Kuil Gigi Suci dan pemandangan bukit') },
      { slug: 'nuwara-eliya', name: L('Nuwara Eliya', 'نوراليا', 'Nuwara Eliya'), blurb: L('Tea plantations and cool mountain air', 'مزارع الشاي والهواء الجبلي البارد', 'Ladang teh dan udara sejuk') },
      { slug: 'bentota', name: L('Bentota', 'بنتوتة', 'Bentota'), blurb: L('Beaches and water sports on the south coast', 'شواطئ ورياضات مائية على الساحل الجنوبي', 'Pantai dan sukan air di pantai selatan') }
    ],
    attractions: [
      { name: L('Temple of the Tooth', 'معبد السن', 'Kuil Gigi Suci'), city: 'kandy', desc: L('Sacred Buddhist temple on Kandy lake.', 'معبد بوذي مقدس على بحيرة كاندي.', 'Kuil Buddha suci di tasik Kandy.') },
      { name: L('Sigiriya Rock Fortress', 'قلعة صخرة سيجيريا', 'Kubu Batu Sigiriya'), city: 'colombo', desc: L('Ancient rock citadel rising from the jungle.', 'قلعة صخرية قديمة ترتفع من الغابة.', 'Kota batu purba di tengah hutan.') },
      { name: L('Nuwara Eliya tea country', 'مزارع شاي نوراليا', 'Ladang teh Nuwara Eliya'), city: 'nuwara-eliya', desc: L('Scenic train rides through tea plantations.', 'رحلات قطار خلابة عبر مزارع الشاي.', 'Perjalanan kereta api melalui ladang teh.') },
      { name: L('Bentota River safari', 'سفاري نهر بنتوتة', 'Safari Sungai Bentota'), city: 'bentota', desc: L('Mangrove boat trips and water sports.', 'رحلات قوارب بين أشجار المانغروف ورياضات مائية.', 'Lawatan bot bakau dan sukan air.') }
    ],
    hotels: [
      { name: L('Cinnamon Grand Colombo', 'سينامون غراند كولومبو', 'Cinnamon Grand Colombo'), city: 'colombo', stars: 5, area: L('City centre', 'وسط المدينة', 'Pusat bandar') },
      { name: L('The Grand Kandyan', 'ذا غراند كانديان', 'The Grand Kandyan'), city: 'kandy', stars: 5, area: L('Kandy hills', 'تلال كاندي', 'Bukit Kandy') },
      { name: L('Heritance Ahungalla', 'هريتاج أهونغالا', 'Heritance Ahungalla'), city: 'bentota', stars: 5, area: L('Beachfront', 'على الشاطئ', 'Tepi pantai') }
    ],
    restaurants: [
      { name: L('Ministry of Crab', 'وزارة السلطعون', 'Ministry of Crab'), city: 'colombo', cuisine: L('Seafood', 'مأكولات بحرية', 'Makanan laut') },
      { name: L('The Empire Cafe', 'ذا إمباير كافيه', 'The Empire Cafe'), city: 'kandy', cuisine: L('Sri Lankan', 'سريلانكي', 'Sri Lanka') }
    ],
    malls: [
      { name: L('Colombo City Centre', 'كولومبو سيتي سنتر', 'Colombo City Centre'), city: 'colombo' }
    ],
    weather: [
      { city: 'colombo', high: '31°C', low: '25°C', note: L('Tropical; west coast is best Dec–Mar.', 'استوائي؛ الساحل الغربي أفضل من ديسمبر إلى مارس.', 'Tropika; pantai barat terbaik Dis–Mac.') },
      { city: 'kandy', high: '28°C', low: '20°C', note: L('Mild hill climate all year.', 'مناخ جبلي معتدل طوال العام.', 'Iklim bukit sederhana sepanjang tahun.') }
    ],
    offers: [
      { title: L('Sri Lanka highlights — 5 nights', 'أبرز معالم سريلانكا — 5 ليالٍ', 'Sorotan Sri Lanka — 5 malam'), days: 6, nights: 5, price: '3,600', includes: L('Hotels, private driver, Kandy & Nuwara Eliya tours', 'فنادق، سائق خاص، جولات كاندي ونوراليا', 'Hotel, pemandu peribadi, lawatan Kandy & Nuwara Eliya') }
    ]
  },
  {
    slug: 'vietnam',
    flag: '🇻🇳',
    name: L('Vietnam', 'فيتنام', 'Vietnam'),
    short: L('Ha Long Bay cruises, lantern streets and mountain rice fields', 'رحلات خليج هالونغ وأسواق الفوانيس وحقول الأرز الجبلية', 'Pelayaran Teluk Ha Long, jalan tanglung dan sawah padi'),
    summary: L(
      'Vietnam stretches from Ha Long Bay’s emerald waters and Hanoi’s old quarter to Hoi An’s lantern-lit lanes and the beaches of Da Nang and Phu Quoc.',
      'تمتد فيتنام من مياه خليج هالونغ الزمردية والحي القديم في هانوي إلى أزقة هوي أن المضاءة بالفوانيس وشواطئ دا نانغ وفو كوك.',
      'Vietnam terbentang dari perairan Zamrud Teluk Ha Long dan kuarters lama Hanoi ke lorong tanglung Hoi An dan pantai Da Nang.'
    ),
    bestTime: L('Mar–Apr & Sep–Nov', 'مارس–أبريل وسبتمبر–نوفمبر', 'Mac–Apr & Sep–Nov'),
    currency: L('Vietnamese Dong (VND)', 'دونغ فيتنامي (VND)', 'Dong Vietnam (VND)'),
    language: L('Vietnamese (English in tourist areas)', 'الفيتنامية (الإنجليزية في المناطق السياحية)', 'Vietnam (Inggeris di kawasan pelancongan)'),
    visa: L('E-visa available for GCC citizens', 'التأشيرة الإلكترونية متاحة لمواطني الخليج', 'E-visa tersedia untuk warganegara GCC'),
    cities: [
      { slug: 'hanoi', name: L('Hanoi', 'هانوي', 'Hanoi'), blurb: L('Old Quarter and Ho Chi Minh Mausoleum', 'الحي القديم وضريح هو تشي منه', 'Kuarters Lama dan Makam Ho Chi Minh') },
      { slug: 'halong-bay', name: L('Ha Long Bay', 'خليج هالونغ', 'Teluk Ha Long'), blurb: L('Overnight cruises among limestone islands', 'رحلات ليلية بين الجزر الجيرية', 'Pelayaran semalaman antara pulau batu kapur') },
      { slug: 'hoi-an', name: L('Hoi An', 'هوي أن', 'Hoi An'), blurb: L('Lantern-lit ancient town and tailor shops', 'بلدة قديمة بالفوانيس ومحلات خياطة', 'Bandar purba dengan tanglung dan kedai jahitan') },
      { slug: 'phu-quoc', name: L('Phu Quoc', 'فو كوك', 'Phu Quoc'), blurb: L('Island beaches and cable car', 'شواطئ الجزيرة والتلفريك', 'Pantai pulau dan kereta kabel') }
    ],
    attractions: [
      { name: L('Ha Long Bay cruise', 'رحلة خليج هالونغ', 'Pelayaran Teluk Ha Long'), city: 'halong-bay', desc: L('Thousands of limestone karsts rising from emerald water.', 'آلاف التكوينات الجيرية ترتفع من مياه زمردية.', 'Ribuan batu kapur di atas air zamrud.') },
      { name: L('Hoi An Ancient Town', 'بلدة هوي أن القديمة', 'Bandar Purba Hoi An'), city: 'hoi-an', desc: L('UNESCO streets, lanterns and riverside cafés.', 'شوارع يونسكو وفوانيس ومقاهي على النهر.', 'Jalan UNESCO, tanglung dan kafe tepi sungai.') },
      { name: L('Hoan Kiem Lake', 'بحيرة هوان كيم', 'Tasik Hoan Kiem'), city: 'hanoi', desc: L('The heart of Hanoi’s old quarter.', 'قلب الحي القديم في هانوي.', 'Jantung kuarters lama Hanoi.') },
      { name: L('Golden Bridge, Ba Na Hills', 'الجسر الذهبي، با نا هيلز', 'Jambatan Emas, Ba Na Hills'), city: 'hoi-an', desc: L('Giant stone hands holding a mountain walkway.', 'أيدٍ حجرية عملاقة تحمل ممشى جبليًا.', 'Tangan batu gergasi memegang titi gunung.') }
    ],
    hotels: [
      { name: L('Sofitel Legend Metropole Hanoi', 'فندق سوفيتيل ميتيروبول هانوي', 'Sofitel Legend Metropole Hanoi'), city: 'hanoi', stars: 5, area: L('French Quarter', 'الحي الفرنسي', 'Kuarters Perancis') },
      { name: L('Anantara Hoi An Resort', 'منتجع أنانتارا هوي أن', 'Anantara Hoi An Resort'), city: 'hoi-an', stars: 5, area: L('Thu Bon River', 'نهر تو بون', 'Sungai Thu Bon') },
      { name: L('Vinpearl Phu Quoc', 'فينبيرل فو كوك', 'Vinpearl Phu Quoc'), city: 'phu-quoc', stars: 5, area: L('Long Beach', 'الشاطئ الطويل', 'Pantai Panjang') }
    ],
    restaurants: [
      { name: L('Bun Cha Huong Lien', 'بون تشا هونغ لين', 'Bun Cha Huong Lien'), city: 'hanoi', cuisine: L('Hanoi street food', 'طعام شوارع هانوي', 'Makanan jalanan Hanoi') },
      { name: L('Morning Glory', 'مورنينغ غلوري', 'Morning Glory'), city: 'hoi-an', cuisine: L('Vietnamese', 'فيتنامي', 'Vietnam') }
    ],
    malls: [
      { name: L('Vincom Center', 'فينكوم سنتر', 'Vincom Center'), city: 'hanoi' },
      { name: L('Vincom Plaza', 'فينكوم بلازا', 'Vincom Plaza'), city: 'phu-quoc' }
    ],
    weather: [
      { city: 'hanoi', high: '30°C', low: '21°C', note: L('Humid summers and mild winters.', 'صيف رطب وشتاء معتدل.', 'Musim panas lembap, musim sejuk sederhana.') },
      { city: 'hoi-an', high: '31°C', low: '23°C', note: L('Best from February to August.', 'الأفضل من فبراير إلى أغسطس.', 'Terbaik Februari–Ogos.') }
    ],
    offers: [
      { title: L('Vietnam north to central — 6 nights', 'فيتنام من الشمال إلى الوسط — 6 ليالٍ', 'Vietnam utara ke tengah — 6 malam'), days: 7, nights: 6, price: '3,800', includes: L('Hotels, domestic flight, Ha Long cruise, guided tours', 'فنادق، رحلة داخلية، رحلة خليج هالونغ، جولات', 'Hotel, penerbangan domestik, pelayaran Ha Long, lawatan') }
    ]
  },
  {
    slug: 'egypt',
    flag: '🇪🇬',
    name: L('Egypt', 'مصر', 'Mesir'),
    short: L('Pyramids, Nile cruises and Red Sea resorts', 'الأهرامات ورحلات النيل ومنتجعات البحر الأحمر', 'Piramid, pelayaran Nil dan pusat peranginan Laut Merah'),
    summary: L(
      'The Pyramids of Giza, the Nile in Luxor and the Red Sea reefs of Sharm El Sheikh and Hurghada make Egypt a bucket-list destination for history and sunshine.',
      'أهرامات الجيزة ونهر النيل في الأقصر وشعاب البحر الأحمر في شرم الشيخ والغردقة تجعل مصر وجهة أحلام للتاريخ والشمس.',
      'Piramid Giza, Sungai Nil di Luxor dan terumbu Laut Merah di Sharm El Sheikh menjadikan Mesir destinasi sejarah dan matahari.'
    ),
    bestTime: L('Oct–Apr (cooler season)', 'أكتوبر–أبريل (الموسم الأبرد)', 'Okt–Apr (musim lebih sejuk)'),
    currency: L('Egyptian Pound (EGP)', 'جنيه مصري (EGP)', 'Paun Mesir (EGP)'),
    language: L('Arabic & English', 'العربية والإنجليزية', 'Arab & Inggeris'),
    visa: L('Visa on arrival or e-visa available', 'تأشيرة عند الوصول أو إلكترونية', 'Visa semasa ketibaan atau e-visa'),
    cities: [
      { slug: 'cairo', name: L('Cairo', 'القاهرة', 'Cairo'), blurb: L('Pyramids, museums and Khan el-Khalili', 'الأهرامات والمتاحف وخان الخليلي', 'Piramid, muzium dan Khan el-Khalili') },
      { slug: 'luxor', name: L('Luxor', 'الأقصر', 'Luxor'), blurb: L('Ancient temples and Nile cruises', 'المعابد القديمة ورحلات النيل', 'Kuil purba dan pelayaran Nil') },
      { slug: 'sharm-el-sheikh', name: L('Sharm El Sheikh', 'شرم الشيخ', 'Sharm El Sheikh'), blurb: L('Red Sea beaches and coral reefs', 'شواطئ البحر الأحمر والشعاب المرجانية', 'Pantai Laut Merah dan terumbu karang') },
      { slug: 'hurghada', name: L('Hurghada', 'الغردقة', 'Hurghada'), blurb: L('Diving resorts and island trips', 'منتجعات الغوص ورحلات الجزر', 'Resort menyelam dan pulau') }
    ],
    attractions: [
      { name: L('Pyramids of Giza', 'أهرامات الجيزة', 'Piramid Giza'), city: 'cairo', desc: L('The last standing wonder of the ancient world.', 'آخر عجائب العالم القديم الباقية.', 'Keajaiban dunia purba yang masih berdiri.') },
      { name: L('Egyptian Museum', 'المتحف المصري', 'Muzium Mesir'), city: 'cairo', desc: L('Tutankhamun’s treasures in Tahrir Square.', 'كنوز توت عنخ آمون في ميدان التحرير.', 'Harta Tutankhamun di Dataran Tahrir.') },
      { name: L('Karnak Temple', 'معبد الكرنك', 'Kuil Karnak'), city: 'luxor', desc: L('Vast temple complex on the east bank of the Nile.', 'مجمع معابد ضخم على الضفة الشرقية للنيل.', 'Kompleks kuil besar di tebing timur Nil.') },
      { name: L('Ras Mohammed National Park', 'محمية رأس محمد', 'Taman Negara Ras Mohammed'), city: 'sharm-el-sheikh', desc: L('World-class snorkelling and diving.', 'غطس واستكشاف من الطراز العالمي.', 'Snorkeling dan menyelam bertaraf dunia.') }
    ],
    hotels: [
      { name: L('Marriott Mena House', 'فندق ماريوت مينا هاوس', 'Marriott Mena House'), city: 'cairo', stars: 5, area: L('Giza — pyramid views', 'الجيزة — إطلالة على الأهرامات', 'Giza — pemandangan piramid') },
      { name: L('Sofitel Winter Palace Luxor', 'فندق سوفيتيل وينتر بالاس الأقصر', 'Sofitel Winter Palace Luxor'), city: 'luxor', stars: 5, area: L('Nile corniche', 'كورنيش النيل', 'Corniche Nil') },
      { name: L('Savoy Sharm El Sheikh', 'فندق سافوي شرم الشيخ', 'Savoy Sharm El Sheikh'), city: 'sharm-el-sheikh', stars: 5, area: L('White Knight Beach', 'شاطئ وايت نايت', 'Pantai White Knight') }
    ],
    restaurants: [
      { name: L('Abou Tarek', 'أبو طارق', 'Abou Tarek'), city: 'cairo', cuisine: L('Koshary', 'كشري', 'Koshary') },
      { name: L('Sofra', 'سفرة', 'Sofra'), city: 'luxor', cuisine: L('Egyptian', 'مصري', 'Mesir') }
    ],
    malls: [
      { name: L('Cairo Festival City Mall', 'كايرو فستيفال سيتي مول', 'Cairo Festival City Mall'), city: 'cairo' },
      { name: L('SOHO Square', 'سوهو سكوير', 'SOHO Square'), city: 'sharm-el-sheikh' }
    ],
    weather: [
      { city: 'cairo', high: '35°C', low: '23°C', note: L('Hot summers, mild winters — best Oct–Apr.', 'صيف حار وشتاء معتدل — الأفضل أكتوبر–أبريل.', 'Musim panas panas, musim sejuk sederhana.') },
      { city: 'sharm-el-sheikh', high: '33°C', low: '24°C', note: L('Sunny beach weather all year.', 'طقس شاطئي مشمس طوال العام.', 'Cuaca pantai cerah sepanjang tahun.') }
    ],
    offers: [
      { title: L('Cairo & Nile cruise — 5 nights', 'القاهرة ورحلة النيل — 5 ليالٍ', 'Cairo & pelayaran Nil — 5 malam'), days: 6, nights: 5, price: '3,700', includes: L('Hotels, Nile cruise, guided tours, transfers', 'فنادق، رحلة نيلية، جولات مرشدة، توصيلات', 'Hotel, pelayaran Nil, lawatan berpandu, pemindahan') }
    ]
  },
  {
    slug: 'china',
    flag: '🇨🇳',
    name: L('China', 'الصين', 'China'),
    short: L('Great Wall, futuristic skylines and silk-road history', 'سور الصين العظيم ومدن المستقبل وتاريخ طريق الحرير', 'Tembok Besar, langit futuristik dan sejarah Jalan Sutera'),
    summary: L(
      'Beijing’s Great Wall and Forbidden City, Shanghai’s Bund and Guangzhou’s trade markets offer a mix of imperial history and modern city energy.',
      'سور الصين العظيم والمدينة المحرمة في بكين وذا بوند في شنغهاي وأسواق كوانزو التجارية تمزج التاريخ الإمبراطوري بطاقة المدينة الحديثة.',
      'Tembok Besar dan Kota Terlarang Beijing, The Bund Shanghai dan pasar perdagangan Guangzhou menawarkan sejarah dan tenaga bandar moden.'
    ),
    bestTime: L('Apr–May & Sep–Oct', 'أبريل–مايو وسبتمبر–أكتوبر', 'Apr–Mei & Sep–Okt'),
    currency: L('Chinese Yuan (CNY)', 'يوان صيني (CNY)', 'Yuan China (CNY)'),
    language: L('Mandarin (English in major hotels)', 'الماندرين (الإنجليزية في الفنادق الكبرى)', 'Mandarin (Inggeris di hotel utama)'),
    visa: L('Visa required — we assist with the application', 'التأشيرة مطلوبة — نساعدك في التقديم', 'Visa diperlukan — kami bantu permohonan'),
    cities: [
      { slug: 'beijing', name: L('Beijing', 'بكين', 'Beijing'), blurb: L('Great Wall, Forbidden City and hutongs', 'سور الصين العظيم والمدينة المحرمة والأحياء القديمة', 'Tembok Besar, Kota Terlarang dan hutong') },
      { slug: 'shanghai', name: L('Shanghai', 'شنغهاي', 'Shanghai'), blurb: L('The Bund skyline and Yu Garden', 'أفق البوند وحديقة يو', 'Langit The Bund dan Taman Yu') },
      { slug: 'guangzhou', name: L('Guangzhou', 'كوانزو', 'Guangzhou'), blurb: L('Canton Tower and wholesale markets', 'برج كانتون وأسواق الجملة', 'Menara Canton dan pasar borong') },
      { slug: 'guilin', name: L('Guilin', 'جولين', 'Guilin'), blurb: L('Karst peaks and Li River cruises', 'قمم جيرية ورحلات نهر لي', 'Puncak karst dan pelayaran Sungai Li') }
    ],
    attractions: [
      { name: L('Great Wall of China', 'سور الصين العظيم', 'Tembok Besar China'), city: 'beijing', desc: L('Walk the Mutianyu section with cable car.', 'تجوّل في قسم موتيانيو مع التلفريك.', 'Berjalan di bahagian Mutianyu dengan kereta kabel.') },
      { name: L('Forbidden City', 'المدينة المحرمة', 'Kota Terlarang'), city: 'beijing', desc: L('Imperial palace of the Ming and Qing dynasties.', 'القصر الإمبراطوري لسلالتي مينغ وتشينغ.', 'Istana diraja dinasti Ming dan Qing.') },
      { name: L('The Bund', 'ذا بوند', 'The Bund'), city: 'shanghai', desc: L('Historic waterfront facing the Pudong skyline.', 'واجهة مائية تاريخية تقابل أفق بودونغ.', 'Tepi air bersejarah menghadap langit Pudong.') },
      { name: L('Li River cruise', 'رحلة نهر لي', 'Pelayaran Sungai Li'), city: 'guilin', desc: L('Bamboo rafts and karst scenery.', 'طوف الخيزران ومناظر الكارست.', 'Rakit buluh dan pemandangan karst.') }
    ],
    hotels: [
      { name: L('The Peninsula Beijing', 'فندق بينينسولا بكين', 'The Peninsula Beijing'), city: 'beijing', stars: 5, area: L('Wangfujing', 'وانغفوجينغ', 'Wangfujing') },
      { name: L('The Shanghai EDITION', 'ذا شنغهاي إديشن', 'The Shanghai EDITION'), city: 'shanghai', stars: 5, area: L('Nanjing Road', 'طريق نانجينغ', 'Jalan Nanjing') },
      { name: L('White House Hotel Guilin', 'وايت هاوس هوتل جولين', 'White House Hotel Guilin'), city: 'guilin', stars: 4, area: L('Two Rivers & Four Lakes', 'النهران والبحيرات الأربع', 'Dua Sungai & Empat Tasik') }
    ],
    restaurants: [
      { name: L('Quanjude Roast Duck', 'تشوان جو ديه', 'Quanjude Roast Duck'), city: 'beijing', cuisine: L('Peking duck', 'بط بكين', 'Itik Peking') },
      { name: L('Din Tai Fung', 'دين تاي فونغ', 'Din Tai Fung'), city: 'shanghai', cuisine: L('Dim sum', 'ديم سم', 'Dim sum') }
    ],
    malls: [
      { name: L('Taikoo Li Sanlitun', 'تايكو لي سانليتون', 'Taikoo Li Sanlitun'), city: 'beijing' },
      { name: L('Nanjing Road Pedestrian Street', 'شارع نانجينغ للمشاة', 'Jalan Pejalan Kaki Nanjing'), city: 'shanghai' }
    ],
    weather: [
      { city: 'beijing', high: '31°C', low: '22°C', note: L('Hot humid summers, cold winters.', 'صيف حار رطب وشتاء بارد.', 'Musim panas panas lembap, musim sejuk sejuk.') },
      { city: 'shanghai', high: '32°C', low: '25°C', note: L('Pleasant in spring and autumn.', 'لطيف في الربيع والخريف.', 'Sederhana pada musim bunga dan luruh.') }
    ],
    offers: [
      { title: L('Beijing & Shanghai — 5 nights', 'بكين وشنغهاي — 5 ليالٍ', 'Beijing & Shanghai — 5 malam'), days: 6, nights: 5, price: '4,200', includes: L('Hotels, domestic flight, Great Wall & city tours', 'فنادق، رحلة داخلية، سور الصين وجولات المدن', 'Hotel, penerbangan domestik, Tembok Besar & lawatan') }
    ]
  },
  {
    slug: 'united-kingdom',
    flag: '🇬🇧',
    name: L('United Kingdom', 'المملكة المتحدة', 'United Kingdom'),
    short: L('London landmarks, museums and countryside escapes', 'معالم لندن والمتاحف ورحلات الريف', 'Mercu tanda London, muzium dan percutian luar bandar'),
    summary: L(
      'Big Ben, Buckingham Palace, world-class museums and easy day trips to Oxford, Bath and the Cotswolds make London a favourite for Gulf families escaping the summer heat.',
      'بيغ بن وقصر باكنغهام والمتاحف العالمية ورحلات اليوم إلى أكسفورد وباث وكوتسوولدز تجعل لندن المفضلة لدى العائلات الخليجية هربًا من حرارة الصيف.',
      'Big Ben, Istana Buckingham, muzium bertaraf dunia dan perjalanan sehari ke Oxford, Bath dan Cotswolds.'
    ),
    bestTime: L('May–Sep (warmest months)', 'مايو–سبتمبر (أدفأ الأشهر)', 'Mei–Sep (bulan paling hangat)'),
    currency: L('Pound Sterling (GBP)', 'جنيه إسترليني (GBP)', 'Paun Sterling (GBP)'),
    language: L('English', 'الإنجليزية', 'Inggeris'),
    visa: L('Visa required — apply early', 'التأشيرة مطلوبة — قدّم مبكرًا', 'Visa diperlukan — mohon awal'),
    cities: [
      { slug: 'london', name: L('London', 'لندن', 'London'), blurb: L('Royal landmarks, museums and West End shows', 'المعالم الملكية والمتاحف وعروض ويست إند', 'Mercu tanda diraja, muzium dan persembahan West End') },
      { slug: 'manchester', name: L('Manchester', 'مانشستر', 'Manchester'), blurb: L('Football, music and northern culture', 'كرة القدم والموسيقى وثقافة الشمال', 'Bola sepak, muzik dan budaya utara') },
      { slug: 'edinburgh', name: L('Edinburgh', 'إدنبرة', 'Edinburgh'), blurb: L('Castle, festival and Scottish highlands gateway', 'القلعة والمهرجانات وبوابة المرتفعات الاسكتلندية', 'Istana, festival dan pintu masuk Highlands') }
    ],
    attractions: [
      { name: L('Big Ben & Westminster', 'بيغ بن وويستمينستر', 'Big Ben & Westminster'), city: 'london', desc: L('The classic London postcard view.', 'بطاقة لندن الكلاسيكية.', 'Pemandangan poskad klasik London.') },
      { name: L('British Museum', 'المتحف البريطاني', 'Muzium British'), city: 'london', desc: L('World history under one roof — free entry.', 'تاريخ العالم تحت سقف واحد — دخول مجاني.', 'Sejarah dunia di bawah satu bumbung — percuma.') },
      { name: L('Buckingham Palace', 'قصر باكنغهام', 'Istana Buckingham'), city: 'london', desc: L('The King’s official London residence.', 'المقر الرسمي للملك في لندن.', 'Kediaman rasmi Raja di London.') },
      { name: L('Edinburgh Castle', 'قلعة إدنبرة', 'Istana Edinburgh'), city: 'edinburgh', desc: L('Historic fortress above the city.', 'حصن تاريخي يطل على المدينة.', 'Kubu bersejarah di atas bandar.') }
    ],
    hotels: [
      { name: L('The Savoy', 'فندق ذا ساڤوي', 'The Savoy'), city: 'london', stars: 5, area: L('Covent Garden', 'كوفنت غاردن', 'Covent Garden') },
      { name: L('The Langham, London', 'ذا لانغهام لندن', 'The Langham, London'), city: 'london', stars: 5, area: L('Regent Street', 'شارع ريجنت', 'Regent Street') },
      { name: L('The Balmoral', 'ذا بالمورال', 'The Balmoral'), city: 'edinburgh', stars: 5, area: L('Princes Street', 'شارع برينسس', 'Princes Street') }
    ],
    restaurants: [
      { name: L('Dishoom', 'ديشوم', 'Dishoom'), city: 'london', cuisine: L('Bombay-style Indian', 'هندي على طريقة بومباي', 'India gaya Bombay') },
      { name: L('Duck & Waffle', 'داك آند وافل', 'Duck & Waffle'), city: 'london', cuisine: L('Modern European', 'أوروبي عصري', 'Eropah moden') }
    ],
    malls: [
      { name: L('Westfield London', 'ويستفيلد لندن', 'Westfield London'), city: 'london' },
      { name: L('Harrods', 'هارودز', 'Harrods'), city: 'london' }
    ],
    weather: [
      { city: 'london', high: '23°C', low: '14°C', note: L('Mild summers, frequent light rain.', 'صيف معتدل وأمطار خفيفة متكررة.', 'Musim panas sederhana, hujan renyai kerap.') },
      { city: 'edinburgh', high: '19°C', low: '11°C', note: L('Cooler in the north; bring layers.', 'أبرد في الشمال؛ أحضر ملابس طبقات.', 'Lebih sejuk di utara; bawa lapisan pakaian.') }
    ],
    offers: [
      { title: L('London highlights — 5 nights', 'أبرز معالم لندن — 5 ليالٍ', 'Sorotan London — 5 malam'), days: 6, nights: 5, price: '6,500', includes: L('Central hotel, airport transfers, London Pass & day tour', 'فندق مركزي، توصيل المطار، بطاقة لندن وجولة يومية', 'Hotel tengah bandar, pemindahan, London Pass & lawatan') }
    ]
  },
  {
    slug: 'russia',
    flag: '🇷🇺',
    name: L('Russia', 'روسيا', 'Rusia'),
    short: L('Moscow’s Red Square, St Petersburg palaces and winter magic', 'الساحة الحمراء في موسكو وقصور سانت بطرسبرغ وسحر الشتاء', 'Dataran Merah Moscow, istana St Petersburg dan keajaiban musim sejuk'),
    summary: L(
      'Lady of the skies: the Kremlin and Red Square in Moscow, the Hermitage and canals of St Petersburg, and the Black Sea coast of Sochi.',
      'كنوز روسيا: الكرملين والساحة الحمراء في موسكو، ومتحف هيرميتاج وقنوات سانت بطرسبرغ، وساحل البحر الأسود في سوتشي.',
      'Kremlin dan Dataran Merah di Moscow, Hermitage dan terusan St Petersburg, serta pantai Laut Hitam Sochi.'
    ),
    bestTime: L('May–Sep for cities; Dec–Feb for snow', 'مايو–سبتمبر للمدن؛ ديسمبر–فبراير للثلوج', 'Mei–Sep untuk bandar; Dis–Feb untuk salji'),
    currency: L('Russian Ruble (RUB)', 'روبل روسي (RUB)', 'Rubel Rusia (RUB)'),
    language: L('Russian (English in hotels)', 'الروسية (الإنجليزية في الفنادق)', 'Rusia (Inggeris di hotel)'),
    visa: L('Visa required — we help with the paperwork', 'التأشيرة مطلوبة — نساعدك في الأوراق', 'Visa diperlukan — kami bantu dokumen'),
    cities: [
      { slug: 'moscow', name: L('Moscow', 'موسكو', 'Moscow'), blurb: L('Red Square, Kremlin and metro art', 'الساحة الحمراء والكرملين وفن المترو', 'Dataran Merah, Kremlin dan seni metro') },
      { slug: 'st-petersburg', name: L('St Petersburg', 'سانت بطرسبرغ', 'St Petersburg'), blurb: L('Palaces, canals and the Hermitage', 'القصور والقنوات ومتحف هيرميتاج', 'Istana, terusan dan Hermitage') },
      { slug: 'sochi', name: L('Sochi', 'سوتشي', 'Sochi'), blurb: L('Black Sea beaches and mountain resorts', 'شواطئ البحر الأسود ومنتجعات الجبال', 'Pantai Laut Hitam dan resort gunung') }
    ],
    attractions: [
      { name: L('Red Square', 'الساحة الحمراء', 'Dataran Merah'), city: 'moscow', desc: L('St Basil’s Cathedral and the Kremlin walls.', 'كاتدرائية القديس باسيل وأسوار الكرملين.', 'Katedral St Basil dan tembok Kremlin.') },
      { name: L('Hermitage Museum', 'متحف هيرميتاج', 'Muzium Hermitage'), city: 'st-petersburg', desc: L('One of the world’s greatest art collections.', 'واحد من أعظم مجموعات الفن في العالم.', 'Salah satu koleksi seni terbesar dunia.') },
      { name: L('Church of the Saviour on Spilled Blood', 'كنيسة المخلص على الدم', 'Gereja Penyelamat di atas Darah'), city: 'st-petersburg', desc: L('Colourful onion domes beside the canal.', 'قباب ملونة بجانب القناة.', 'Kubah bawang berwarna di tepi terusan.') },
      { name: L('Sochi Riviera Park', 'منتزه ريفييرا سوتشي', 'Taman Riviera Sochi'), city: 'sochi', desc: L('Seaside gardens and Black Sea beaches.', 'حدائق بحرية وشواطئ البحر الأسود.', 'Taman tepi laut dan pantai Laut Hitam.') }
    ],
    hotels: [
      { name: L('Hotel National Moscow', 'فندق ناشونال موسكو', 'Hotel National Moscow'), city: 'moscow', stars: 5, area: L('Near the Kremlin', 'قرب الكرملين', 'Berhampiran Kremlin') },
      { name: L('Grand Hotel Europe', 'غراند هوتل يوروب', 'Grand Hotel Europe'), city: 'st-petersburg', stars: 5, area: L('Nevsky Prospekt', 'شارع نيفسكي', 'Nevsky Prospekt') },
      { name: L('Swissotel Sochi Kamelia', 'سويسوتيل سوتشي كاميليا', 'Swissotel Sochi Kamelia'), city: 'sochi', stars: 5, area: L('Black Sea coast', 'ساحل البحر الأسود', 'Pantai Laut Hitam') }
    ],
    restaurants: [
      { name: L('Cafe Pushkin', 'كافيه بوشكين', 'Cafe Pushkin'), city: 'moscow', cuisine: L('Russian', 'روسي', 'Rusia') },
      { name: L('Terrassa', 'تيراسا', 'Terrassa'), city: 'st-petersburg', cuisine: L('Mediterranean', 'متوسطي', 'Mediterranean') }
    ],
    malls: [
      { name: L('GUM', 'غوم', 'GUM'), city: 'moscow' },
      { name: L('Galeria', 'غاليريا', 'Galeria'), city: 'st-petersburg' }
    ],
    weather: [
      { city: 'moscow', high: '24°C', low: '13°C', note: L('Warm summers and snowy winters.', 'صيف دافئ وشتاء مثلج.', 'Musim panas hangat, musim sejuk bersalji.') },
      { city: 'sochi', high: '29°C', low: '20°C', note: L('Subtropical coast — mild all year.', 'ساحل شبه استوائي — معتدل طوال العام.', 'Pantai subtropika — sederhana sepanjang tahun.') }
    ],
    offers: [
      { title: L('Moscow & St Petersburg — 5 nights', 'موسكو وسانت بطرسبرغ — 5 ليالٍ', 'Moscow & St Petersburg — 5 malam'), days: 6, nights: 5, price: '4,800', includes: L('Hotels, train between cities, guided Kremlin & Hermitage visits', 'فنادق، قطار بين المدينتين، جولات الكرملين وهيرميتاج', 'Hotel, kereta api antara bandar, lawatan Kremlin & Hermitage') }
    ]
  }
];

export const SERVICES = [
  {
    icon: 'plane',
    title: L('International & domestic flights', 'طيران دولي وداخلي', 'Penerbangan antarabangsa & domestik'),
    body: L('Ticketing to and across Asia at competitive fares, including domestic flights inside Malaysia and neighbouring countries.', 'حجوزات طيران إلى آسيا وداخلها بأسعار تنافسية، بما في ذلك الرحلات الداخلية في ماليزيا والدول المجاورة.', 'Tiket ke dan di seluruh Asia pada harga berpatutan, termasuk penerbangan domestik.')
  },
  {
    icon: 'hotel',
    title: L('Hotel reservations', 'حجز الفنادق', 'Tempahan hotel'),
    body: L('3 to 5-star hotels and family apartments near the attractions you want to see — booked and confirmed for you.', 'فنادق من 3 إلى 5 نجوم وشقق عائلية قرب المعالم التي تريد زيارتها — نحجزها ونؤكدها لك.', 'Hotel 3 hingga 5 bintang dan apartmen keluarga berhampiran tarikan — ditempah dan disahkan.')
  },
  {
    icon: 'car',
    title: L('Private driver & airport transfers', 'سائق خاص وتوصيل المطار', 'Pemandu peribadi & pemindahan lapangan terbang'),
    body: L('Air-conditioned cars with Arabic- or English-speaking drivers, meet-and-greet at arrivals, and point-to-point transfers between cities.', 'سيارات مكيفة مع سائقين يتحدثون العربية أو الإنجليزية، واستقبال في صالة الوصول، وتوصيل بين المدن.', 'Kereta berhawa dingin dengan pemandu, sambutan ketibaan dan pemindahan antara bandar.')
  },
  {
    icon: 'map',
    title: L('Tours & sightseeing', 'الجولات السياحية', 'Lawatan & lawatan berpandu'),
    body: L('Half-day and full-day guided tours: city landmarks, theme parks, island hopping, hiking and cultural experiences.', 'جولات نصف ويوم كامل مع مرشد: معالم المدينة، المتنزهات، الجزر، المشي والتجارب الثقافية.', 'Lawatan separuh dan sehari penuh: mercu tanda, taman tema, pulau dan budaya.')
  },
  {
    icon: 'passport',
    title: L('Visa & travel documents', 'التأشيرة ومستندات السفر', 'Visa & dokumen perjalanan'),
    body: L('Guidance on visa requirements and application support for Malaysia and other Asian destinations.', 'إرشاد حول متطلبات التأشيرة ودعم التقديم لماليزيا وغيرها من الوجهات الآسيوية.', 'Panduan keperluan visa dan sokongan permohonan untuk Malaysia dan destinasi Asia lain.')
  },
  {
    icon: 'shield',
    title: L('Travel insurance', 'تأمين السفر', 'Insurans perjalanan'),
    body: L('Optional medical and trip-cancellation cover sourced from trusted Malaysian insurers.', 'تغطية طبية وإلغاء رحلة اختيارية من شركات تأمين ماليزية موثوقة.', 'Perlindungan perubatan dan pembatalan perjalanan pilihan daripada penanggung insurans Malaysia.')
  },
  {
    icon: 'users',
    title: L('Groups & corporate travel', 'رحلات المجموعات والشركات', 'Kumpulan & perjalanan korporat'),
    body: L('Custom itineraries for families, weddings, company retreats and incentives — one coordinator for the whole group.', 'برامج مخصصة للعائلات والأعراس ورحلات الشركات — منسق واحد لكامل المجموعة.', 'Itinerari tersuai untuk keluarga, perkahwinan dan syarikat — satu penyelaras untuk seluruh kumpulan.')
  },
  {
    icon: 'halal',
    title: L('Halal-friendly holidays', 'عطلات صديقة للحلال', 'Percutian mesra halal'),
    body: L('Halal restaurants, prayer-friendly itineraries and Muslim-friendly hotels selected with Gulf travellers in mind.', 'مطاعم حلال وبرامج تراعي الصلاة وفنادق صديقة للمسلمين مختارة لتناسب المسافرين الخليجيين.', 'Restoran halal, itinerari mesra solat dan hotel mesra Muslim untuk pengembara Teluk.')
  }
];

export const BRANCHES = [
  {
    city: L('Kuala Lumpur', 'كوالالمبور', 'Kuala Lumpur'),
    role: L('Head office', 'المكتب الرئيسي', 'Pejabat utama'),
    hours: L('Daily 9:00 – 21:00 (MYT)', 'يوميًا 9:00 – 21:00 (بتوقيت ماليزيا)', 'Harian 9:00 – 21:00 (MYT)'),
    lines: L('Kuala Lumpur & Selangor', 'كوالالمبور وسيلانجور', 'Kuala Lumpur & Selangor')
  },
  {
    city: L('Penang', 'بينانغ', 'Pulau Pinang'),
    role: L('Northern desk', 'مكتب الشمال', 'Meja utara'),
    hours: L('Daily 9:00 – 18:00 (MYT)', 'يوميًا 9:00 – 18:00 (بتوقيت ماليزيا)', 'Harian 9:00 – 18:00 (MYT)'),
    lines: L('Penang, Langkawi & Kedah', 'بينانغ ولنكاوي وكيدا', 'Pulau Pinang, Langkawi & Kedah')
  },
  {
    city: L('Langkawi', 'لنكاوي', 'Langkawi'),
    role: L('Island desk', 'مكتب الجزيرة', 'Meja pulau'),
    hours: L('Daily 9:00 – 18:00 (MYT)', 'يوميًا 9:00 – 18:00 (بتوقيت ماليزيا)', 'Harian 9:00 – 18:00 (MYT)'),
    lines: L('Langkawi & Perlis', 'لنكاوي وبيرليس', 'Langkawi & Perlis')
  }
];

export const TESTIMONIALS = [
  {
    name: 'Ahmed Al-Harbi',
    from: L('Riyadh, Saudi Arabia', 'الرياض، السعودية', 'Riyadh, Arab Saudi'),
    trip: L('7 days in Malaysia', '7 أيام في ماليزيا', '7 hari di Malaysia'),
    rating: 5,
    quote: L(
      'The driver met us at KLIA with a sign and the whole week went exactly as planned. The kids still talk about the cable car.',
      'استقبلنا السائق في مطار كوالالمبور بلوحة تحمل اسمنا، وسارت الرحلة بالكامل كما خُطط لها. ما زال الأطفال يتحدثون عن التلفريك.',
      'Pemandu menunggu kami di KLIA dan sepanjang minggu berjalan seperti dirancang. Anak-anak masih bercakap tentang kereta kabel.'
    )
  },
  {
    name: 'Fatima Al-Mansouri',
    from: L('Dubai, UAE', 'دبي، الإمارات', 'Dubai, UAE'),
    trip: L('Penang & Langkawi', 'بينانغ ولنكاوي', 'Pulau Pinang & Langkawi'),
    rating: 5,
    quote: L(
      'Every restaurant they suggested was halal and the hotels were close to everything. Booking over WhatsApp was so easy.',
      'كل المطاعم التي اقترحوها كانت حلال والفنادق قريبة من كل شيء. الحجز عبر واتساب كان سهلًا جدًا.',
      'Setiap restoran yang dicadangkan halal dan hotel berdekatan dengan segalanya. Tempahan melalui WhatsApp sangat mudah.'
    )
  },
  {
    name: 'Yousef Al-Otaibi',
    from: L('Kuwait City, Kuwait', 'مدينة الكويت، الكويت', 'Kuwait City, Kuwait'),
    trip: L('Family holiday, 10 days', 'عطلة عائلية، 10 أيام', 'Percutian keluarga, 10 hari'),
    rating: 5,
    quote: L(
      'They planned a calm itinerary for my parents and a busy one for the kids. Not a single day was wasted.',
      'خططوا برنامجًا هادئًا لوالديّ وآخر مليئًا بالأنشطة للأطفال. لم يضع يوم واحد.',
      'Mereka merancang itinerari tenang untuk ibu bapa saya dan padat untuk anak-anak. Tiada sehari pun terbuang.'
    )
  },
  {
    name: 'Noura Al-Qahtani',
    from: L('Doha, Qatar', 'الدوحة، قطر', 'Doha, Qatar'),
    trip: L('Kuala Lumpur city break', 'إجازة كوالالمبور', 'Percutian Kuala Lumpur'),
    rating: 5,
    quote: L(
      'Quick replies, clear prices and a spotless car. Exactly what we needed for a short notice trip.',
      'ردود سريعة وأسعار واضحة وسيارة نظيفة. بالضبط ما احتجناه لرحلة في وقت قصير.',
      'Balasan pantas, harga jelas dan kereta bersih. Tepat seperti yang kami perlukan.'
    )
  }
];

export const TIPS = [
  {
    slug: 'best-time-to-visit-malaysia',
    category: L('Planning', 'تخطيط', 'Perancangan'),
    date: '2026-11-18',
    read: 4,
    title: L('Best time to visit Malaysia', 'أفضل وقت لزيارة ماليزيا', 'Masa terbaik melawat Malaysia'),
    excerpt: L('Malaysia is a year-round destination, but the right month depends on which coast you are visiting.', 'ماليزيا وجهة صالحة طوال العام، لكن الشهر المناسب يعتمد على الساحل الذي تزوره.', 'Malaysia boleh dilawati sepanjang tahun, tetapi bulan terbaik bergantung pada pantai yang dituju.'),
    body: [
      L('Malaysia sits close to the equator, so temperatures stay around 24–33°C all year. The distinction is rain, not heat.', 'تقع ماليزيا قريبة من خط الاستواء، لذا تبقى درجات الحرارة حول 24–33 درجة طوال العام. الفرق في الأمطار لا في الحرارة.', 'Malaysia berhampiran khatulistiwa, jadi suhu kekal sekitar 24–33°C sepanjang tahun. Bezanya hujan, bukan panas.'),
      L('The west coast — Langkawi, Penang and Kuala Lumpur — is driest between November and March. The east coast — Perhentian, Redang and Tioman — peaks between April and September when the west coast gets its monsoon showers.', 'الساحل الغربي — لنكاوي وبينانغ وكوالالمبور — يكون أكثر جفافًا بين نوفمبر ومارس. أما الساحل الشرقي — بيرهنتيان وريدانغ وتيومان — فموسمه بين أبريل وسبتمبر حين تهطل أمطار الرياح الموسمية على الغرب.', 'Pantai barat — Langkawi, Pulau Pinang dan Kuala Lumpur — paling kering antara November dan Mac. Pantai timur — Perhentian, Redang dan Tioman — paling sesuai April hingga September.'),
      L('For a first trip that covers Kuala Lumpur, Langkawi and Penang, plan for December to March. Book hotels and domestic flights at least four weeks ahead during school holidays.', 'للرحلة الأولى التي تشمل كوالالمبور ولنكاوي وبينانغ، خطط بين ديسمبر ومارس. احجز الفنادق والرحلات الداخلية قبل أربعة أسابيع على الأقل في العطلات المدرسية.', 'Untuk perjalanan pertama ke Kuala Lumpur, Langkawi dan Pulau Pinang, rancang antara Disember dan Mac. Tempah hotel dan penerbangan domestik sekurang-kurangnya empat minggu lebih awal.')
    ]
  },
  {
    slug: 'what-to-pack-tropical-holiday',
    category: L('Packing', 'حقيبة السفر', 'Pembungkusan'),
    date: '2026-11-10',
    read: 3,
    title: L('What to pack for a tropical holiday', 'ماذا تحزم لحقيبة عطلة استوائية؟', 'Apa yang perlu dibawa untuk percutian tropika'),
    excerpt: L('Light layers, reef-safe sunscreen and a rain jacket will cover almost every day of a Malaysian trip.', 'ملابس خفيفة وواقٍ شمسي صديق للبيئة ومعطف مطر تكفي لمعظم أيام رحلتك في ماليزيا.', 'Pakaian ringan, pelindung matahari dan jaket hujan mencukupi untuk hampir setiap hari.'),
    body: [
      L('Pack light, breathable clothing — cotton and linen work best in the humidity. A light jumper helps on mountain trips such as Genting Highlands and Cameron Highlands.', 'احزم ملابس خفيفة وقابلة للتهوية — القطن والكتان الأفضل في الرطوبة. وسترة خفيفة مفيدة في الرحلات الجبلية مثل جنتنغ هايلاندز وكاميرون هايلاندز.', 'Bawa pakaian ringan dan bernafas — kapas dan linen terbaik dalam kelembapan. Baju sejuk nipis berguna di kawasan pergunungan.'),
      L('Bring a compact umbrella or rain jacket, reef-safe sunscreen (SPF 50), insect repellent for evenings and a universal travel adapter. UK-style plug sockets are standard in Malaysia.', 'أحضر مظلة صغيرة أو معطف مطر، وواقي شمس (SPF 50)، وطارد حشرات للمساء، ومحول سفر عالمي. مقابس المملكة المتحدة قياسية في ماليزيا.', 'Bawa payung lipat atau jaket hujan, pelindung matahari (SPF 50), penghalau serangga dan penyesuai perjalanan. Soket UK standard di Malaysia.'),
      L('Modest dress is appreciated in mosques and rural areas — a light scarf is useful for women visiting religious sites. Dress for comfort; you will walk more than you think.', 'الملابس المحتشمة مستحسنة في المساجد والمناطق الريفية — وشاح خفيف مفيد للنساء عند زيارة المواقع الدينية. ارتدِ ملابس مريحة؛ فستسير أكثر مما تتوقع.', 'Pakaian sopan dihargai di masjid dan kawasan luar bandar — selendang nipis berguna untuk wanita. Pakai untuk keselesaan.')
    ]
  },
  {
    slug: 'halal-food-guide-malaysia',
    category: L('Food', 'الطعام', 'Makanan'),
    date: '2026-10-29',
    read: 5,
    title: L('Halal food guide for travellers', 'دليل الطعام الحلال للمسافرين', 'Panduan makanan halal untuk pengembara'),
    excerpt: L('Where to eat with confidence and what local dishes you should not miss.', 'أين تأكل بثقة وما الأطباق المحلية التي لا يجب أن تفوتها.', 'Tempat makan dengan yakin dan hidangan tempatan yang tidak boleh dilepaskan.'),
    body: [
      L('Malaysia is one of the easiest countries in Asia for halal dining — most restaurants are halal-certified and pork-free options are widely available. Look for the official JAKIM halal logo on menus and storefronts.', 'ماليزيا من أسهل دول آسيا في الطعام الحلال — معظم المطاعم حلال ومعتمدة وخيارات الطعام الخالي من لحم الخنزير متوفرة على نطاق واسع. ابحث عن شعار الحلال الرسمي من جاكيم في القوائم والواجهات.', 'Malaysia salah satu negara paling mudah di Asia untuk makanan halal — kebanyakan restoran halal dan pilihan tanpa babi mudah didapati. Cari logo halal JAKIM.'),
      L('Do not miss: nasi lemak for breakfast, satay at a night market, char kway teow from a halal stall, roti canai and teh tarik at a mamak restaurant, and fresh tropical fruit at any pasar.', 'لا تفوّت: ناسي ليماك للإفطار، والساتيه في السوق الليلي، وتشار كواي تياو من بسطة حلال، وروتي تشاناي وتيه تاريك في مطعم ماماك، والفواكه الاستوائية الطازجة في أي سوق.', 'Jangan lepaskan: nasi lemak, satay di pasar malam, char kway teow dari gerai halal, roti canai dan teh tarik di restoran mamak, serta buah tropika segar.'),
      L('In Kuala Lumpur, head to Kampung Baru for traditional Malay food, Jalan Alor for street stalls and the food courts of Suria KLCC or Pavilion for air-conditioned options.', 'في كوالالمبور، توجّه إلى كامبونغ بارو للطعام الملايوي التقليدي، وشارع ألور لبسطات الشوارع، ومطاعم مولات سوريا KLCC أو بافيليون للخيارات المكيفة.', 'Di Kuala Lumpur, pergi ke Kampung Baru untuk makanan Melayu tradisional, Jalan Alor untuk gerai jalanan dan pusat beli-belah Suria KLCC atau Pavilion.')
    ]
  },
  {
    slug: 'money-and-payments-malaysia',
    category: L('Money', 'المال', 'Wang'),
    date: '2026-10-15',
    read: 3,
    title: L('Money, cards and payments in Malaysia', 'المال والبطاقات والمدفوعات في ماليزيا', 'Wang, kad dan pembayaran di Malaysia'),
    excerpt: L('How much cash to carry, where to exchange and which payment apps actually work.', 'كم من النقد تحمل، وأين تصرف، وأي تطبيقات الدفع تعمل فعلًا.', 'Berapa banyak tunai, tempat menukar wang dan aplikasi pembayaran yang berfungsi.'),
    body: [
      L('The local currency is the Malaysian Ringgit (MYR). Cards are accepted in most malls, hotels and restaurants, but keep some ringgit for street food, markets and small stalls.', 'العملة المحلية هي الرينغيت الماليزي (MYR). البطاقات مقبولة في معظم المولات والفنادق والمطاعم، لكن احتفظ ببعض النقد لطعام الشوارع والأسواق والبسطات الصغيرة.', 'Mata wang tempatan ialah Ringgit Malaysia (MYR). Kad diterima di kebanyakan pusat beli-belah, hotel dan restoran, tetapi simpan ringgit untuk makanan jalanan dan gerai kecil.'),
      L('Exchange money at licensed money changers or bank ATMs rather than airport counters for better rates. ATMs are everywhere in Kuala Lumpur, Penang and Langkawi.', 'اصرف العملة في محلات الصرافة المرخصة أو ماكينات البنوك بدلًا من مكاتب المطار للحصول على أسعار أفضل. ماكينات الصراف متوفرة في كل مكان بكوالالمبور وبينانغ ولنكاوي.', 'Tukar wang di kedai pertukaran berlesen atau ATM bank untuk kadar lebih baik. ATM ada di mana-mana di Kuala Lumpur, Pulau Pinang dan Langkawi.'),
      L('Budget roughly RM 100–150 per person per day for meals and local transport; tours and theme-park tickets are extra and best booked in advance.', 'خصّص ميزانية تقارب 100–150 رينغيت للشخص يوميًا للطعام والمواصلات المحلية؛ الجولات وتذاكر المتنزهات إضافية ويُفضل حجزها مسبقًا.', 'Belanjawan kira-kira RM 100–150 seorang sehari untuk makanan dan pengangkutan tempatan; lawatan dan tiket taman tema berasingan.')
    ]
  },
  {
    slug: 'family-travel-tips',
    category: L('Families', 'العائلات', 'Keluarga'),
    date: '2026-09-30',
    read: 4,
    title: L('Travelling with children: tips for a smooth trip', 'السفر مع الأطفال: نصائح لرحلة سلسة', 'Melancong dengan anak-anak: tip perjalanan lancar'),
    excerpt: L('Travelling with a family is easier when the pace, transport and hotels are planned around the youngest travellers.', 'السفر مع العائلة أسهل عندما تُخطط الوتيرة والمواصلات والفنادق حول أصغر المسافرين.', 'Melancong bersama keluarga lebih mudah apabila rentak, pengangkutan dan hotel dirancang untuk si kecil.'),
    body: [
      L('Keep the first day light. A private airport transfer and a hotel near the city centre give children time to settle before the sightseeing starts.', 'اجعل اليوم الأول خفيفًا. توصيل خاص من المطار وفندق قريب من وسط المدينة يمنح الأطفال وقتًا للاستراحة قبل بدء الجولات.', 'Biarkan hari pertama santai. Pemindahan lapangan terbang peribadi dan hotel berhampiran pusat bandar memberi anak-anak masa untuk berehat.'),
      L('Build in downtime: one main attraction per day, a pool break in the afternoon and early dinners. Theme parks such as Sunway Lagoon and Genting Highlands are best visited on weekdays.', 'أدخل فترات راحة: معلم رئيسي واحد يوميًا، وفترة مسبح بعد الظهر، وعشاء مبكر. من الأفضل زيارة المتنزهات مثل صنواي لاغون وجنتنغ هايلاندز في أيام الأسبوع.', 'Sediakan masa berehat: satu tarikan utama sehari, waktu kolam pada petang dan makan malam awal. Taman tema seperti Sunway Lagoon dan Genting Highlands lebih baik dilawati pada hari bekerja.'),
      L('Book hotels with connecting rooms or family suites, request a child seat with your driver and carry snacks and water for transfers. Tell us ages before we plan — we adjust the itinerary accordingly.', 'احجز فنادق بغرف متصلة أو أجنحة عائلية، واطلب كرسي أطفال مع السائق، واحمل وجبات خفيفة وماء للتوصيلات. أخبرنا بالأعمار قبل التخطيط — نعدّل البرنامج بناءً على ذلك.', 'Tempah hotel dengan bilik bersambung atau suite keluarga, minta kerusi kanak-kanak bersama pemandu dan bawa snek serta air. Beritahu kami umur anak-anak sebelum kami merancang.')
    ]
  }
];

export const FAQ = [
  {
    q: L('How do I book a trip?', 'كيف أحجز رحلة؟', 'Bagaimana saya menempah perjalanan?'),
    a: L('Send us your dates and destination on WhatsApp or through the booking form. We reply with an itinerary and a clear price, then confirm once you are happy.', 'أرسل لنا تواريخك ووجهتك عبر واتساب أو نموذج الحجز. نرد ببرنامج وسعر واضح، ثم نؤكد الحجز بعد موافقتك.', 'Hantar tarikh dan destinasi anda melalui WhatsApp atau borang tempahan. Kami balas dengan itinerari dan harga jelas.')
  },
  {
    q: L('Are the prices per person or per trip?', 'هل الأسعار للشخص أم للرحلة؟', 'Adakah harga untuk seorang atau perjalanan?'),
    a: L('Package prices on this site are for one traveller unless marked otherwise. Short trips and transfers are marked per person or per car.', 'أسعار الباقات في هذا الموقع لمسافر واحد ما لم يُذكر خلاف ذلك. الرحلات القصيرة والتوصيلات محددة للشخص أو للسيارة.', 'Harga pakej di laman ini untuk seorang pengembara melainkan dinyatakan. Perjalanan singkat ditanda seorang atau kereta.')
  },
  {
    q: L('Do you provide halal food and prayer stops?', 'هل توفرون طعامًا حلالًا ومواقف للصلاة؟', 'Adakah anda menyediakan makanan halal dan tempat solat?'),
    a: L('Yes. Our itineraries are planned around halal restaurants, prayer rooms and Muslim-friendly hotels, and our drivers know the best stops on each route.', 'نعم. نخطط برامجنا حول المطاعم الحلال وغرف الصلاة والفنادق الصديقة للمسلمين، وسائقونا يعرفون أفضل المواقف في كل طريق.', 'Ya. Itinerari kami dirancang dengan restoran halal, bilik solat dan hotel mesra Muslim.')
  },
  {
    q: L('Can you arrange domestic flights inside Malaysia?', 'هل يمكنكم ترتيب رحلات داخلية في ماليزيا؟', 'Bolehkah anda menguruskan penerbangan domestik di Malaysia?'),
    a: L('Yes — our packages include domestic flights where stated, and we can add extra legs such as Kuala Lumpur to Langkawi or Penang.', 'نعم — تشمل باقاتنا رحلات الطيران الداخلي حيث يُذكر ذلك، ويمكننا إضافة رحلات مثل كوالالمبور إلى لنكاوي أو بينانغ.', 'Ya — pakej kami termasuk penerbangan domestik jika dinyatakan, dan kami boleh menambah laluan seperti Kuala Lumpur ke Langkawi atau Pulau Pinang.')
  }
];
