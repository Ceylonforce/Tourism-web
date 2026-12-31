// Saphaya Sri Lanka — Curated Default Content & Schema (v2)

export const SCHEMA_VERSION = 2;

export const DEFAULT_DATA = {
  version: SCHEMA_VERSION,
  settings: {
    brandName: 'SAPHAYA',
    subtitle: 'SRI LANKA',
    ownerName: 'Kavishka Gayathri Benthotahewa',
    phone: '+94715510150',
    phoneDisplay: '+94 71 551 0150',
    whatsappNumber: '94715510150',
    email: 'kavishkagayathribh@gmail.com',
    location: 'Colombo & Negombo, Sri Lanka',
    hours: 'Daily, 7:00 AM – 10:00 PM (IST / GMT+5:30)',
    heroEyebrow: 'PRIVATE CEYLON JOURNEYS',
    heroHeadline: 'Sri Lanka, paced for the discerning traveler.',
    heroSubheadline:
      'Private chauffeur-guided itineraries, fixed-rate airport transfers, and tailor-made island escapes curated locally by Saphaya.',
    depositPercent: 20,
    paymentGatewayLabel: 'PayHere / Card Checkout (Test Mode — Ready for Live Merchant Keys)'
  },

  heroSlides: [
    {
      id: 'sigiriya',
      shortName: 'Sigiriya',
      title: 'Sigiriya Lion Rock',
      badge: 'UNESCO World Heritage · Cultural Triangle',
      region: 'Cultural Triangle',
      description:
        'Rising 200 metres above the central jungle canopy, this 5th-century royal sky fortress preserves celestial frescoes, ancient terraced water gardens, and sweeping sunrise panoramas.',
      bestSeason: 'Jan – Apr & Jul – Sep',
      highlight: '5th-Century Sky Citadel',
      image: 'images/destinations/sigiriya-hero.jpg',
      mobileImage: 'images/destinations/sigiriya-rock-entrance.jpg',
      mobileCutout: 'images/destinations/cutouts/sigiriya-cutout.png',
      mobilePosition: '50% 42%',
      mobileTitleY: '28%',
      mobileTitleSize: 'clamp(4.4rem, 23vw, 7.2rem)',
      thumb: 'images/destinations/sigiriya.jpg',
      tourSlug: '7-day-classic-ceylon'
    },
    {
      id: 'mirissa',
      shortName: 'Mirissa',
      title: 'Mirissa & Galle Coast',
      badge: 'Indian Ocean Heritage · Southern Coast',
      region: 'Southern Coast',
      description:
        'Where palm-fringed turquoise bays meet 17th-century Dutch ramparts. Set out at dawn for blue whales off Mirissa, then wander lantern-lit cobblestone lanes inside UNESCO-listed Galle Fort.',
      bestSeason: 'Nov – Apr',
      highlight: 'Whale Sanctuary & Dutch Fort',
      image: 'images/destinations/mirissa-coast.jpg',
      mobileImage: 'images/destinations/mirissa.jpg',
      mobileCutout: 'images/destinations/cutouts/mirissa-cutout.png',
      mobilePosition: '51% 58%',
      mobileTitleY: '39%',
      mobileTitleSize: 'clamp(4.6rem, 24vw, 7.6rem)',
      thumb: 'images/destinations/mirissa.jpg',
      tourSlug: '12-day-grand-sri-lanka'
    },
    {
      id: 'ella',
      shortName: 'Ella',
      title: 'Ella & Nine Arch Bridge',
      badge: 'Misty Tea Country · Central Highlands',
      region: 'Central Highlands',
      description:
        'Cradled among emerald tea estates and cloud-forest peaks, Ella pairs scenic hikes along Little Adam’s Peak with Sri Lanka’s celebrated blue-train crossing over the colonial Nine Arch viaduct.',
      bestSeason: 'Year-Round (Best Jan – May)',
      highlight: 'Iconic Highland Rail',
      image: 'images/destinations/ella-train-hero-update.jpg',
      mobileImage: 'images/destinations/demodara-nine-arch-entrance.jpg',
      mobileCutout: 'images/destinations/cutouts/ella-cutout.png',
      mobilePosition: '56% 48%',
      mobileTitleY: '31.5%',
      mobileTitleSize: 'clamp(5.4rem, 30vw, 9rem)',
      thumb: 'images/destinations/ella-nine-arch-train.png',
      tourSlug: '5-day-highlands-safari'
    },
    {
      id: 'yala',
      shortName: 'Yala',
      title: 'Yala National Park',
      badge: 'Untamed Wildlife · Southeastern Coast',
      region: 'Wild South',
      description:
        'Bordering sunlit coastal lagoons and dry-zone forest, Yala shelters one of the world’s highest densities of wild Sri Lankan leopards alongside elephant herds, sloth bears, and vibrant birdlife.',
      bestSeason: 'Feb – Jul',
      highlight: 'Private 4×4 Leopard Safaris',
      image: 'images/destinations/yala-hero-update.jpg',
      mobileImage: 'images/destinations/yala.jpg',
      mobileCutout: 'images/destinations/cutouts/yala-cutout.png',
      mobilePosition: '29% 42%',
      mobileTitleY: '22%',
      mobileTitleSize: 'clamp(5.2rem, 29vw, 8.8rem)',
      thumb: 'images/destinations/yala.jpg',
      tourSlug: '10-day-essential-island'
    },
    {
      id: 'kandy',
      shortName: 'Kandy',
      title: 'Sacred City of Kandy',
      badge: 'Last Royal Kingdom · Hill Capital',
      region: 'Hill Capital',
      description:
        'Set around a tranquil misty lake in the central hills, Sri Lanka’s cultural capital guards the revered Temple of the Sacred Tooth Relic, century-old botanical gardens, and living ceremonial dance.',
      bestSeason: 'Dec – Apr & Aug Perahera',
      highlight: 'Temple of the Sacred Tooth',
      image: 'images/destinations/kandy-hero.jpg',
      mobileImage: 'images/destinations/kandy.jpg',
      mobileCutout: 'images/destinations/cutouts/kandy-cutout.png',
      mobilePosition: '50% 44%',
      mobileTitleY: '26%',
      mobileTitleSize: 'clamp(4.8rem, 26vw, 8rem)',
      thumb: 'images/destinations/kandy.jpg',
      tourSlug: '15-day-ultimate-explorer'
    }
  ],

  promisePillars: [
    {
      num: '01',
      title: 'Private Chauffeur-Guide',
      description: 'Dedicated English-speaking local driver-guide from arrival gate to departure lounge — never shared with strangers.'
    },
    {
      num: '02',
      title: 'Transparent Inclusions',
      description: 'Every itinerary spells out exactly what is covered and what is optional, with fixed USD transfer fares published upfront.'
    },
    {
      num: '03',
      title: 'Comfort-First Fleet',
      description: 'Modern air-conditioned sedans, high-roof Toyota KDH vans, and mini-coaches maintained for island mountain roads.'
    },
    {
      num: '04',
      title: 'Direct Local Host',
      description: 'Planned and supported personally by Kavishka Gayathri Benthotahewa and our certified Sri Lankan field team.'
    }
  ],

  islandChapters: [
    {
      num: '01',
      id: 'ancient',
      title: 'Ancient Kingdoms',
      days: 'Days 01 – 03',
      region: 'Sigiriya · Dambulla · Polonnaruwa',
      description:
        'Ascend 5th-century sky citadels at dawn, step inside painted cave sanctuaries, and wander stone monastic ruins ringed by quiet reservoirs.',
      image: 'images/destinations/sigiriya-rock-entrance.jpg'
    },
    {
      num: '02',
      id: 'highlands',
      title: 'Misty Highlands',
      days: 'Days 04 – 06',
      region: 'Kandy · Nuwara Eliya · Ella',
      description:
        'Climb past cool cedar forests and emerald tea estates before boarding the scenic highland train across cloud bridges into Ella.',
      image: 'images/destinations/ella-nine-arch-train.png'
    },
    {
      num: '03',
      id: 'wildlife',
      title: 'Wild South',
      days: 'Days 07 – 09',
      region: 'Udawalawe · Yala · Minneriya',
      description:
        'Set out at sunrise in private 4x4 safari jeeps to track Sri Lankan leopards, wild elephant herds, peacocks, and coastal wetlands.',
      image: 'images/gallery/leopard.jpg'
    },
    {
      num: '04',
      id: 'coast',
      title: 'Golden Coast',
      days: 'Days 10 – 12',
      region: 'Mirissa · Weligama · Galle Fort',
      description:
        'Unwind beside palm-fringed southern bays, watch blue whales offshore in season, and stroll lantern-lit ramparts inside UNESCO Galle Fort.',
      image: 'images/destinations/down-south-cove.jpg'
    }
  ],

  tours: [
    {
      id: '5-day-highlands-safari',
      slug: '5-day-highlands-safari',
      title: '5-Day Highlands & Safari Escape',
      duration: '5 Days / 4 Nights',
      daysCount: 5,
      nightsCount: 4,
      pricePerPerson: 360,
      minGuests: 2,
      category: 'Wildlife & Safari',
      badge: 'Short Escape',
      rating: 4.9,
      routeSummary: 'Kandy · Nuwara Eliya · Ella · Udawalawe · Mirissa',
      image: 'images/destinations/ella-panorama.jpg',
      summary:
        'Designed for travelers with limited time who still want Sri Lanka’s sacred hill capital, tea-country rail journey, wild elephants, and southern surf.',
      highlights: [
        'Temple of the Sacred Tooth Relic & Peradeniya Botanical Gardens in Kandy',
        'Ramboda Falls & guided Ceylon tea estate tasting in Nuwara Eliya',
        'Scenic blue train ride through misty valleys to Ella & Nine Arch Bridge',
        'Private morning elephant safari in Udawalawe National Park',
        'Relaxed coastal afternoon at Mirissa Bay before airport departure'
      ],
      inclusions: [
        'Private air-conditioned vehicle for the full journey',
        'English-speaking Sri Lankan chauffeur-guide',
        'All fuel, highway tolls, parking & driver accommodation',
        'Colombo BIA Airport pickup and drop-off',
        'Complimentary bottled mineral water daily'
      ],
      exclusions: [
        'Hotel accommodation (add Comfort or Boutique tier during booking)',
        'National park entry fees & 4x4 safari jeep hire',
        'Monument entrance tickets & scenic train seat reservations',
        'Lunches, dinners, personal expenses & gratuities',
        'International flights & Sri Lanka ETA visa'
      ],
      days: [
        {
          day: 1,
          title: 'Arrival & Ascent to Kandy',
          route: 'BIA Airport → Kandy (approx. 3.5 hrs)',
          summary:
            'Meet your chauffeur-guide at Colombo Airport and drive inland into the royal hill capital. Visit the Temple of the Sacred Tooth Relic during the evening ceremony and stroll beside Kandy Lake.',
          overnight: 'Kandy'
        },
        {
          day: 2,
          title: 'Botanical Gardens & Tea Country',
          route: 'Kandy → Nuwara Eliya (approx. 2.5 hrs)',
          summary:
            'Explore Peradeniya’s century-old palm avenues before winding past Ramboda Falls into Sri Lanka’s high-grown tea estates. Tour an active tea factory and sample fresh Orange Pekoe.',
          overnight: 'Nuwara Eliya'
        },
        {
          day: 3,
          title: 'Scenic Train Through the Clouds',
          route: 'Nuwara Eliya (Nanu Oya) → Ella (approx. 3 hrs by rail)',
          summary:
            'Board the celebrated highland train while your chauffeur meets you in Ella with your luggage. Walk to the iconic Nine Arch Bridge in late-afternoon light and enjoy mountain dining.',
          overnight: 'Ella'
        },
        {
          day: 4,
          title: 'Udawalawe Wild Elephant Safari',
          route: 'Ella → Udawalawe → Mirissa (approx. 4.5 hrs)',
          summary:
            'Descend via Ravana Falls to Udawalawe National Park for a private safari among wild elephant herds, water buffalo, and eagles. Continue to the golden southern coast for sunset.',
          overnight: 'Mirissa'
        },
        {
          day: 5,
          title: 'Southern Coast Morning & Departure',
          route: 'Mirissa → BIA Airport (approx. 2.5 hrs via expressway)',
          summary:
            'Unwind on Mirissa beach or join an early turtle-bay swim before taking the Southern Expressway smoothly back to Bandaranaike International Airport.',
          overnight: 'Departure'
        }
      ]
    },
    {
      id: '7-day-classic-ceylon',
      slug: '7-day-classic-ceylon',
      title: '7-Day Classic Ceylon Highlights',
      duration: '7 Days / 6 Nights',
      daysCount: 7,
      nightsCount: 6,
      pricePerPerson: 480,
      minGuests: 2,
      category: 'Cultural & Heritage',
      badge: 'Most Popular',
      rating: 5.0,
      routeSummary: 'Sigiriya · Dambulla · Kandy · Nuwara Eliya · Ella · Yala · Mirissa · Galle',
      image: 'images/destinations/sigiriya-panorama.jpg',
      summary:
        'Our signature week-long circuit uniting UNESCO rock fortresses, highland rail panoramas, Yala leopard safaris, and the historic ramparts of Galle Fort.',
      highlights: [
        'Early-morning climb up Sigiriya Lion Rock (or scenic Pidurangala)',
        'Golden Temple & ancient painted cave shrines at Dambulla',
        'Kandy’s Temple of the Tooth & vibrant Kandyan cultural dance',
        'World-famous Nuwara Eliya to Ella highland train journey',
        'Dawn 4x4 safari in Yala National Park (Block 1)',
        'Sunset walk along UNESCO-listed Galle Dutch Fort'
      ],
      inclusions: [
        'Private air-conditioned vehicle tailored to group size',
        'Dedicated English-speaking chauffeur-guide',
        'Fuel, expressway tolls, parking & driver expenses',
        '24/7 airport welcome & return transfer (CMB)',
        'Daily bottled water & flexible photo stops'
      ],
      exclusions: [
        'Hotel stays (optional Comfort / Boutique upgrades at checkout)',
        'Yala jeep rental & national park conservation tickets',
        'Sigiriya, Dambulla & Temple entrance tickets',
        'Train tickets (assisted by our team on request)',
        'Meals not listed, drinks & travel insurance'
      ],
      days: [
        {
          day: 1,
          title: 'Airport Welcome to the Cultural Triangle',
          route: 'BIA Airport → Sigiriya (approx. 4 hrs)',
          summary:
            'Transfer northeast through coconut plantations and rural towns into Sigiriya. Settle into your jungle lodge and enjoy an optional sunset hike up Pidurangala Rock overlooking the fortress.',
          overnight: 'Sigiriya'
        },
        {
          day: 2,
          title: 'Sigiriya Rock & Dambulla Cave Temple',
          route: 'Sigiriya → Dambulla → Kandy (approx. 3 hrs)',
          summary:
            'Climb Sigiriya Lion Rock before midday heat to see the mirror wall, frescoes, and summit gardens. Continue south via Dambulla’s gilded cave temples into Kandy.',
          overnight: 'Kandy'
        },
        {
          day: 3,
          title: 'Royal Kandy to Tea Country',
          route: 'Kandy → Nuwara Eliya (approx. 2.5 hrs)',
          summary:
            'Visit the Temple of the Sacred Tooth Relic and Peradeniya Gardens before climbing past misty tea gardens and waterfalls to cool Nuwara Eliya.',
          overnight: 'Nuwara Eliya'
        },
        {
          day: 4,
          title: 'The Highland Rail Journey to Ella',
          route: 'Nanu Oya → Ella (rail + local transfer)',
          summary:
            'Ride the legendary hill-country train past rolling estates and cloud valleys to Ella. Spend the afternoon at Nine Arch Bridge and hike Little Adam’s Peak for twilight views.',
          overnight: 'Ella'
        },
        {
          day: 5,
          title: 'Waterfalls & Wild South',
          route: 'Ella → Yala (approx. 2.5 hrs)',
          summary:
            'Drop from the escarpment past Ravana Falls into the dry-zone wilderness surrounding Yala. Rest near your safari lodge ahead of an early wildlife expedition.',
          overnight: 'Yala / Tissamaharama'
        },
        {
          day: 6,
          title: 'Yala Leopard Safari & Galle Fort',
          route: 'Yala → Mirissa / Galle (approx. 3 hrs)',
          summary:
            'Enter Yala National Park at dawn to search for Sri Lankan leopards, sloth bears, crocodiles, and elephants. Cruise west along the coast to Mirissa and stroll Galle Dutch Fort at dusk.',
          overnight: 'Mirissa or Galle'
        },
        {
          day: 7,
          title: 'Coastal Farewell & Airport Transfer',
          route: 'Mirissa / Galle → BIA Airport (approx. 2.5 hrs)',
          summary:
            'Enjoy a final ocean breakfast or brief Colombo stopover depending on your flight time before arriving comfortably at Bandaranaike International Airport.',
          overnight: 'Departure'
        }
      ]
    },
    {
      id: '10-day-essential-island',
      slug: '10-day-essential-island',
      title: '10-Day Essential Island Discovery',
      duration: '10 Days / 9 Nights',
      daysCount: 10,
      nightsCount: 9,
      pricePerPerson: 680,
      minGuests: 2,
      category: 'Grand Round Tours',
      badge: 'Best Value',
      rating: 4.9,
      routeSummary: 'Sigiriya · Polonnaruwa · Minneriya · Kandy · Nuwara Eliya · Ella · Yala · Mirissa',
      image: 'images/destinations/kandy-panorama.jpg',
      summary:
        'Unrushed rhythm with two nights each in Sigiriya, Ella, and Mirissa — pairing ancient royal capitals and Minneriya elephants with southern coast ease.',
      highlights: [
        'Two full days in the Cultural Triangle: Sigiriya, Polonnaruwa & Minneriya',
        'Traditional Sri Lankan village lunch & heritage walk near Habarana',
        'Sacred Kandy Lake, Tooth Temple & Spice Garden stopover',
        'Two scenic nights in Ella for Little Adam’s Peak & Nine Arch Bridge',
        'Yala National Park sunrise wildlife safari',
        'Two relaxing coastal nights in Mirissa with Galle Fort excursion'
      ],
      inclusions: [
        'Private air-conditioned chauffeur-driven vehicle',
        'Dedicated English-speaking guide throughout',
        'Fuel, parking, highway tolls & driver accommodation',
        'BIA Airport arrival & departure transfers',
        'Daily bottled water & curated local dining tips'
      ],
      exclusions: [
        'Hotel accommodation (optional upgrade tiers available)',
        'Park entry permits, Minneriya/Yala jeep hires',
        'Historical site tickets & scenic train fares',
        'Personal meals, whale watching tickets & tips',
        'Flights & visa fees'
      ],
      days: [
        { day: 1, title: 'Welcome to Sigiriya', route: 'BIA Airport → Sigiriya', summary: 'Warm airport greeting and scenic drive north to the heart of the Cultural Triangle.', overnight: 'Sigiriya' },
        { day: 2, title: 'Polonnaruwa Ruins & Minneriya Safari', route: 'Sigiriya Region Loop', summary: 'Explore medieval Polonnaruwa by bicycle or vehicle in the morning, followed by an afternoon jeep safari to watch Minneriya’s wild elephant herds.', overnight: 'Sigiriya' },
        { day: 3, title: 'Sigiriya Fortress & Kandy', route: 'Sigiriya → Dambulla → Kandy', summary: 'Morning climb of Sigiriya Lion Rock, lunch en route, Dambulla Cave Temple visit, and evening arrival in Kandy.', overnight: 'Kandy' },
        { day: 4, title: 'Highland Estates & Tea Tasting', route: 'Kandy → Nuwara Eliya', summary: 'Morning visit to the Temple of the Tooth and Royal Botanic Gardens, then wind up into Nuwara Eliya’s misty plantations.', overnight: 'Nuwara Eliya' },
        { day: 5, title: 'Blue Train to Ella', route: 'Nanu Oya → Ella (Train)', summary: 'Take the iconic scenic railway through tea valleys and waterfalls into relaxed Ella village.', overnight: 'Ella' },
        { day: 6, title: 'Ella Slow Day & Viewpoints', route: 'Ella Local', summary: 'Hike Little Adam’s Peak, photograph Nine Arch Bridge at sunrise, and join an optional Sri Lankan cooking class.', overnight: 'Ella' },
        { day: 7, title: 'Journey to Yala Wilderness', route: 'Ella → Yala', summary: 'Stop at Ravana Falls before descending to Yala. Unwind beside the forest border ahead of tomorrow’s safari.', overnight: 'Yala' },
        { day: 8, title: 'Yala Safari & South Coast', route: 'Yala → Mirissa', summary: 'Dawn leopard-tracking safari in Yala, followed by a coastal transfer to Mirissa’s palm-lined shores.', overnight: 'Mirissa' },
        { day: 9, title: 'Mirissa Bay & Galle Dutch Fort', route: 'Mirissa · Galle Excursion', summary: 'Free morning for beach rest or whale watching (Nov–Apr), plus a golden-hour visit to Galle Fort ramparts.', overnight: 'Mirissa' },
        { day: 10, title: 'Return to Colombo Airport', route: 'Mirissa → BIA Airport', summary: 'Expressway transfer back to Colombo Airport timed gracefully to your international flight.', overnight: 'Departure' }
      ]
    },
    {
      id: '12-day-grand-sri-lanka',
      slug: '12-day-grand-sri-lanka',
      title: '12-Day Grand Sri Lanka Journey',
      duration: '12 Days / 11 Nights',
      daysCount: 12,
      nightsCount: 11,
      pricePerPerson: 840,
      minGuests: 2,
      category: 'Grand Round Tours',
      badge: 'Signature',
      rating: 5.0,
      routeSummary: 'Sigiriya · Polonnaruwa · Kandy · Nuwara Eliya · Ella · Yala · Mirissa · Colombo',
      image: 'images/destinations/down-south-panorama.jpg',
      summary:
        'A balanced 12-day grand sweep combining deep heritage, misty tea estates, three serene nights on the southern coast, and a curated Colombo finale.',
      highlights: [
        'Three UNESCO heritage sites: Sigiriya, Polonnaruwa & Galle Fort',
        'Two-night stays in Sigiriya, Ella & three nights in Mirissa',
        'Minneriya elephant gathering & Yala leopard safari',
        'Guided Colombo architecture, Gangaramaya Temple & Pettah market finale'
      ],
      inclusions: [
        'Private air-conditioned chauffeur-driven vehicle',
        'English-speaking Sri Lankan driver-guide',
        'All fuel, tolls, parking & driver board',
        'Airport meet-and-greet & return drop-off',
        'Bottled water & 24/7 concierge support'
      ],
      exclusions: [
        'Hotel rooms (selectable by tier at booking)',
        'Safari jeeps & national park entry fees',
        'Cultural monument passes & train tickets',
        'Personal dining, optional excursions & gratuities',
        'Airfare & travel insurance'
      ],
      days: [
        { day: 1, title: 'Arrival in Sigiriya', route: 'BIA Airport → Sigiriya', summary: 'Airport pickup and private transfer to Sigiriya’s serene forested foothills.', overnight: 'Sigiriya' },
        { day: 2, title: 'Sigiriya, Polonnaruwa & Minneriya', route: 'Cultural Triangle', summary: 'Morning fortress ascent or ancient ruins tour followed by wild elephant safari in Minneriya.', overnight: 'Sigiriya' },
        { day: 3, title: 'Dambulla Caves to Kandy', route: 'Sigiriya → Kandy', summary: 'Step inside Dambulla’s cave sanctuaries and reach Kandy in time for lakeside evening reflection.', overnight: 'Kandy' },
        { day: 4, title: 'Nuwara Eliya Tea Hills', route: 'Kandy → Nuwara Eliya', summary: 'Sacred Tooth Temple, botanical gardens, Ramboda Falls, and a working Ceylon tea factory.', overnight: 'Nuwara Eliya' },
        { day: 5, title: 'Scenic Rail to Ella', route: 'Nanu Oya → Ella (Train)', summary: 'Cloud-forest railway adventure across stone viaducts to Ella.', overnight: 'Ella' },
        { day: 6, title: 'Ella Mountain Trails', route: 'Ella Region', summary: 'Visit Nine Arch Bridge, Little Adam’s Peak, and optional tea-estate picnic.', overnight: 'Ella' },
        { day: 7, title: 'Wild Yala Arrival', route: 'Ella → Yala', summary: 'Scenic descent via Ravana Falls and evening relaxation near Yala National Park.', overnight: 'Yala' },
        { day: 8, title: 'Dawn Safari to Mirissa', route: 'Yala → Mirissa', summary: 'Private early-morning jeep safari before heading to the sunlit southern coast.', overnight: 'Mirissa' },
        { day: 9, title: 'Indian Ocean Leisure', route: 'Mirissa', summary: 'Optional seasonal whale watching, snorkeling with sea turtles, or pure hammock calm.', overnight: 'Mirissa' },
        { day: 10, title: 'Galle Fort & Coastal Crafts', route: 'Mirissa · Galle Fort', summary: 'Explore Dutch-colonial alleys, independent boutiques, and cliffside rampart sunsets in Galle.', overnight: 'Mirissa' },
        { day: 11, title: 'Colombo City & Heritage Finale', route: 'Mirissa → Colombo', summary: 'Drive up the coast for a curated tour of Gangaramaya Temple, Galle Face Green, and Colombo’s vibrant dining scene.', overnight: 'Colombo' },
        { day: 12, title: 'Smooth Departure Transfer', route: 'Colombo → BIA Airport', summary: 'Private transfer to Colombo International Airport with plenty of time for check-in.', overnight: 'Departure' }
      ]
    },
    {
      id: '15-day-ultimate-explorer',
      slug: '15-day-ultimate-explorer',
      title: '15-Day Ultimate Coast-to-Coast Explorer',
      duration: '15 Days / 14 Nights',
      daysCount: 15,
      nightsCount: 14,
      pricePerPerson: 990,
      minGuests: 2,
      category: 'Beach & Coastal',
      badge: 'Grand Explorer',
      rating: 4.9,
      routeSummary: 'Negombo · Anuradhapura · Trincomalee · Sigiriya · Kandy · Ella · Yala · Colombo',
      image: 'images/destinations/trincomalee.jpg',
      summary:
        'Our most expansive island odyssey — adding Sri Lanka’s sacred northern capital Anuradhapura and three turquoise days on the unspoiled East Coast in Trincomalee.',
      highlights: [
        'Unspoiled East Coast beaches: Nilaveli, Marble Beach & Pigeon Island snorkeling',
        'Two-millennia-old sacred stupas of Anuradhapura & Polonnaruwa',
        'Sigiriya Fortress, Minneriya elephants & Kandy cultural heartland',
        'Three nights in Ella’s cool cloud-forest highlands',
        'Yala National Park leopard safari & Colombo city finale'
      ],
      inclusions: [
        'Private air-conditioned chauffeur-guided transport (15 days)',
        'Experienced English-speaking local guide',
        'Fuel, parking, tolls & driver meals/lodging',
        'Colombo BIA Airport pickup & drop-off',
        'Daily mineral water & trip concierge support'
      ],
      exclusions: [
        'Hotel stays (optional upgrades available)',
        'Pigeon Island boat & marine park fees',
        'Yala/Minneriya jeeps & national park fees',
        'Historical entry passes, train fares & meals',
        'International airfare & visa'
      ],
      days: [
        { day: 1, title: 'Lagoon Welcome in Negombo', route: 'BIA Airport → Negombo (25 mins)', summary: 'Shake off jet lag beside Negombo’s golden beach and Dutch canal.', overnight: 'Negombo' },
        { day: 2, title: 'Sacred City of Anuradhapura', route: 'Negombo → Anuradhapura', summary: 'Visit the Sri Maha Bodhi tree and towering white stupas of Sri Lanka’s first ancient capital.', overnight: 'Anuradhapura' },
        { day: 3, title: 'East Coast Arrival: Trincomalee', route: 'Anuradhapura → Trincomalee', summary: 'Cross the northern plains to calm turquoise bays on the Indian Ocean east coast.', overnight: 'Trincomalee' },
        { day: 4, title: 'Pigeon Island Snorkeling', route: 'Nilaveli & Pigeon Island', summary: 'Morning boat excursion to coral reefs teeming with reef fish and sea turtles; quiet afternoon on Nilaveli Beach.', overnight: 'Trincomalee' },
        { day: 5, title: 'Koneswaram Cliff & Marble Beach', route: 'Trincomalee Region', summary: 'Tour the clifftop Hindu shrine overlooking Trincomalee harbour and relax on translucent Marble Beach.', overnight: 'Trincomalee' },
        { day: 6, title: 'Trincomalee to Sigiriya', route: 'Trincomalee → Sigiriya', summary: 'Head inland into lush dry-zone forests for an evening view of the Lion Rock silhouette.', overnight: 'Sigiriya' },
        { day: 7, title: 'Sigiriya & Minneriya Safari', route: 'Cultural Triangle', summary: 'Morning fortress ascent followed by an afternoon elephant safari at Minneriya or Kaudulla.', overnight: 'Sigiriya' },
        { day: 8, title: 'Dambulla Caves to Kandy', route: 'Sigiriya → Kandy', summary: 'Golden cave sanctuaries of Dambulla and evening serenity at Kandy’s Temple of the Tooth.', overnight: 'Kandy' },
        { day: 9, title: 'Nuwara Eliya Tea Highlands', route: 'Kandy → Nuwara Eliya', summary: 'Tea estates, misty pine ridges, and Gregory Lake in Little England.', overnight: 'Nuwara Eliya' },
        { day: 10, title: 'Scenic Highland Train', route: 'Nanu Oya → Ella (Train)', summary: 'Slow, unforgettable rail ride past emerald tea pickers into Ella.', overnight: 'Ella' },
        { day: 11, title: 'Nine Arch & Little Adam’s Peak', route: 'Ella Region', summary: 'Leisurely mountain hikes, café stops, and sweeping views across Ella Gap.', overnight: 'Ella' },
        { day: 12, title: 'Upper Diyaluma Waterfalls', route: 'Ella Excursion', summary: 'Day excursion to Sri Lanka’s second-highest waterfall and its natural rock infinity pools.', overnight: 'Ella' },
        { day: 13, title: 'Yala Wilderness Lodge', route: 'Ella → Yala', summary: 'Afternoon safari or dusk relaxation bordering Yala National Park.', overnight: 'Yala' },
        { day: 14, title: 'Yala Dawn Safari to Colombo', route: 'Yala → Colombo', summary: 'Sunrise game drive followed by expressway return to Colombo for a farewell coastal dinner.', overnight: 'Colombo' },
        { day: 15, title: 'Airport Farewell', route: 'Colombo → BIA Airport', summary: 'Relaxed transfer to Bandaranaike International Airport.', overnight: 'Departure' }
      ]
    }
  ],

  transfers: [
    { id: 'negombo', destination: 'Negombo', region: 'West Coast', driveTime: '20 min', distanceKm: 12, sedanPrice: 15 },
    { id: 'colombo', destination: 'Colombo City', region: 'West Coast', driveTime: '45 min', distanceKm: 35, sedanPrice: 20 },
    { id: 'kalutara', destination: 'Kalutara', region: 'West Coast', driveTime: '1 hr 20 min', distanceKm: 75, sedanPrice: 35 },
    { id: 'bentota', destination: 'Bentota', region: 'West Coast', driveTime: '1 hr 40 min', distanceKm: 100, sedanPrice: 40 },
    { id: 'hikkaduwa', destination: 'Hikkaduwa', region: 'South Coast', driveTime: '2 hrs', distanceKm: 135, sedanPrice: 50 },
    { id: 'kandy', destination: 'Kandy', region: 'Hill Country', driveTime: '3 hrs 15 min', distanceKm: 115, sedanPrice: 50 },
    { id: 'galle', destination: 'Galle Fort', region: 'South Coast', driveTime: '2 hrs 15 min', distanceKm: 150, sedanPrice: 55 },
    { id: 'unawatuna', destination: 'Unawatuna', region: 'South Coast', driveTime: '2 hrs 20 min', distanceKm: 155, sedanPrice: 55 },
    { id: 'sigiriya', destination: 'Sigiriya', region: 'Cultural Triangle', driveTime: '3 hrs 45 min', distanceKm: 165, sedanPrice: 55 },
    { id: 'weligama', destination: 'Weligama', region: 'South Coast', driveTime: '2 hrs 35 min', distanceKm: 170, sedanPrice: 60 },
    { id: 'habarana', destination: 'Habarana', region: 'Cultural Triangle', driveTime: '3 hrs 50 min', distanceKm: 170, sedanPrice: 60 },
    { id: 'mirissa', destination: 'Mirissa', region: 'South Coast', driveTime: '2 hrs 45 min', distanceKm: 178, sedanPrice: 65 },
    { id: 'nuwara-eliya', destination: 'Nuwara Eliya', region: 'Hill Country', driveTime: '4 hrs 45 min', distanceKm: 165, sedanPrice: 70 },
    { id: 'hiriketiya', destination: 'Hiriketiya', region: 'South Coast', driveTime: '3 hrs 15 min', distanceKm: 205, sedanPrice: 75 },
    { id: 'wilpattu', destination: 'Wilpattu', region: 'Cultural Triangle', driveTime: '3 hrs 45 min', distanceKm: 170, sedanPrice: 75 },
    { id: 'anuradhapura', destination: 'Anuradhapura', region: 'Cultural Triangle', driveTime: '4 hrs 15 min', distanceKm: 190, sedanPrice: 80 },
    { id: 'tangalle', destination: 'Tangalle', region: 'South Coast', driveTime: '3 hrs 30 min', distanceKm: 215, sedanPrice: 85 },
    { id: 'polonnaruwa', destination: 'Polonnaruwa', region: 'Cultural Triangle', driveTime: '4 hrs 45 min', distanceKm: 215, sedanPrice: 85 },
    { id: 'trincomalee', destination: 'Trincomalee', region: 'East Coast', driveTime: '5 hrs 30 min', distanceKm: 255, sedanPrice: 100 },
    { id: 'nilaveli', destination: 'Nilaveli', region: 'East Coast', driveTime: '5 hrs 50 min', distanceKm: 270, sedanPrice: 120 },
    { id: 'yala', destination: 'Yala / Tissamaharama', region: 'South Coast', driveTime: '4 hrs 45 min', distanceKm: 295, sedanPrice: 130 },
    { id: 'ella', destination: 'Ella', region: 'Hill Country', driveTime: '5 hrs 45 min', distanceKm: 225, sedanPrice: 140 },
    { id: 'pasikuda', destination: 'Pasikuda', region: 'East Coast', driveTime: '6 hrs', distanceKm: 290, sedanPrice: 150 },
    { id: 'arugam-bay', destination: 'Arugam Bay', region: 'East Coast', driveTime: '7 hrs 15 min', distanceKm: 335, sedanPrice: 200 }
  ],

  fleet: [
    {
      id: 'sedan',
      name: 'Executive Sedan',
      subtitle: 'Couples & Solo Travelers',
      passengers: '1 – 3 Guests',
      luggage: '2 – 3 Large Suitcases',
      rateMultiplier: 1,
      image: 'images/destinations/colombo.jpg',
      features: ['Full dual-zone air conditioning', 'Bottled water & USB fast charging', 'Complimentary flight-delay wait time']
    },
    {
      id: 'van',
      name: 'Toyota KDH High-Roof Van',
      subtitle: 'Most Popular for Families & Small Groups',
      passengers: '4 – 8 Guests',
      luggage: '6 – 8 Large Suitcases',
      rateMultiplier: 1.35,
      image: 'images/destinations/nuwara-eliya-tea-entrance.jpg',
      features: ['Elevated high-roof panoramic windows', 'Rear individual AC vents & reclining seats', 'Generous luggage bay for long circuits']
    },
    {
      id: 'coach',
      name: 'Luxury Mini-Coach',
      subtitle: 'Extended Families & Private Retreats',
      passengers: '9 – 18 Guests',
      luggage: 'Dedicated Rear Luggage Hold',
      rateMultiplier: 2.0,
      image: 'images/destinations/demodara-nine-arch-entrance.jpg',
      features: ['Overhead climate control & extra legroom', 'Dedicated guide microphone & PA audio', 'Chauffeur plus assistant on multi-day trips']
    }
  ],

  hotelTiers: [
    { id: 'transport-only', label: 'Private Transport & Guide Only', perNightPerPerson: 0, note: 'Book your own hotels flexibly' },
    { id: 'comfort', label: 'Comfort 3–4★ Boutique Stays (B&B)', perNightPerPerson: 58, note: 'Handpicked locally owned villas & hotels' },
    { id: 'luxury', label: 'Signature Luxury & Heritage Retreats (B&B)', perNightPerPerson: 135, note: '5★ tea bungalows, jungle lodges & coastal resorts' }
  ],

  gallery: [
    { id: 'g1', type: 'photo', category: 'Heritage', title: 'Sigiriya Lion Rock & Royal Gardens', location: 'Matale District', image: 'images/destinations/sigiriya-rock-entrance.jpg' },
    { id: 'g2', type: 'video', category: 'Videos', title: 'Dawn Over Nine Arch Bridge', location: 'Ella, Hill Country', duration: '02:18', image: 'images/destinations/ella-panorama.jpg', description: 'Follow the morning blue train winding through misty tea hills and across the iconic nine-arch viaduct in Ella.', videoUrl: '' },
    { id: 'g3', type: 'photo', category: 'Wildlife', title: 'Leopard Country at Yala', location: 'Yala National Park', image: 'images/destinations/yala.jpg' },
    { id: 'g4', type: 'photo', category: 'Coast', title: 'Palm Horizon at Mirissa', location: 'Southern Coast', image: 'images/destinations/mirissa.jpg' },
    { id: 'g5', type: 'photo', category: 'Highlands', title: 'Emerald Tea Ridges', location: 'Nuwara Eliya', image: 'images/destinations/nuwara-eliya-tea-entrance.jpg' },
    { id: 'g6', type: 'photo', category: 'Culture', title: 'Kandy Lake & Temple of the Tooth', location: 'Kandy', image: 'images/destinations/kandy-panorama.jpg' },
    { id: 'g7', type: 'video', category: 'Videos', title: 'Sacred Drums of Kandy', location: 'Temple of the Tooth', duration: '01:54', image: 'images/experiences/kandy_perahera_grand_parade.jpg', description: 'Lantern light, ceremonial drummers, and timeless heritage echoing around Kandy Lake during Sri Lanka’s grand cultural procession.', videoUrl: '' },
    { id: 'g8', type: 'photo', category: 'Heritage', title: 'Misty Dawn Over Sigiriya', location: 'Cultural Triangle', image: 'images/destinations/sander-traa-sigiriya.jpg' },
    { id: 'g9', type: 'photo', category: 'Coast', title: 'Southern Coast & Lighthouse Bay', location: 'Down South', image: 'images/destinations/down-south-panorama.jpg' },
    { id: 'g10', type: 'photo', category: 'Wildlife', title: 'Wild Elephants Bathing', location: 'Minneriya & Udawalawe', image: 'images/destinations/elephants-bathing.jpg' },
    { id: 'g11', type: 'photo', category: 'Heritage', title: 'Ruwanwelisaya Great Stupa', location: 'Anuradhapura', image: 'images/destinations/anuradhapura-panorama.jpg' },
    { id: 'g12', type: 'photo', category: 'Coast', title: 'Galle Dutch Fort Ramparts', location: 'Galle', image: 'images/destinations/galle.jpg' },
    { id: 'g13', type: 'video', category: 'Videos', title: 'Wild Elephants at Golden Hour', location: 'Udawalawe Plains', duration: '02:42', image: 'images/destinations/wild-asian-elephants-entrance.jpg', description: 'Quiet afternoon scenes beside Udawalawe’s reservoirs as family herds cross the open savannah against the highland ridge.', videoUrl: '' },
    { id: 'g14', type: 'photo', category: 'Culture', title: 'Traditional Fire Dance', location: 'Kandy', image: 'images/experiences/kandy_fire_spinning_night.jpg' },
    { id: 'g15', type: 'photo', category: 'Highlands', title: 'Blue Train on Nine Arch Viaduct', location: 'Demodara & Ella', image: 'images/destinations/demodara-nine-arch-entrance.jpg' },
    { id: 'g16', type: 'photo', category: 'Coast', title: 'Bentota River & Lagoon', location: 'Southwest Coast', image: 'images/destinations/bentota.jpg' },
    { id: 'g17', type: 'photo', category: 'Coast', title: 'East Coast Clarity', location: 'Trincomalee', image: 'images/destinations/trincomalee.jpg' },
    { id: 'g18', type: 'photo', category: 'Heritage', title: 'Colombo Oceanfront Skyline', location: 'Colombo', image: 'images/destinations/colombo.jpg' }
  ],

  reviews: [
    {
      id: 'rev-1',
      name: 'Hannah Richter',
      country: 'Munich, Germany',
      tourId: '7-day-classic-ceylon',
      tourTitle: '7-Day Classic Ceylon Highlights',
      rating: 5,
      date: '2026-02-18',
      status: 'published',
      comment:
        'Everything ran like clockwork from our 5 AM landing in Colombo to sunset on Galle Fort ramparts. Having clear inclusions before we paid made booking stress-free, and our guide knew the quietest morning hour to climb Sigiriya.'
    },
    {
      id: 'rev-2',
      name: 'Callum & Priya Bennett',
      country: 'Bristol, United Kingdom',
      tourId: '10-day-essential-island',
      tourTitle: '10-Day Essential Island Discovery',
      rating: 5,
      date: '2026-01-29',
      status: 'published',
      comment:
        'Two nights each in Sigiriya, Ella, and Mirissa was the ideal pace. We saw wild elephants in Minneriya, took the blue train through the tea estates, and never once felt rushed into tourist shops.'
    },
    {
      id: 'rev-3',
      name: 'Claire Dubois',
      country: 'Lyon, France',
      tourId: '12-day-grand-sri-lanka',
      tourTitle: '12-Day Grand Sri Lanka Journey',
      rating: 5,
      date: '2025-12-14',
      status: 'published',
      comment:
        'Kavishka answered every question quickly on WhatsApp before we flew and even helped us adjust our Yala departure after a late dinner in Ella. The Toyota KDH van was spotless all twelve days.'
    },
    {
      id: 'rev-4',
      name: 'Daniel & Maya Sato',
      country: 'Melbourne, Australia',
      tourId: '5-day-highlands-safari',
      tourTitle: '5-Day Highlands & Safari Escape',
      rating: 5,
      date: '2025-11-22',
      status: 'published',
      comment:
        'We only had five days between work trips and Saphaya crafted the sharpest possible loop — Kandy, Nuwara Eliya, the Ella train, Udawalawe elephants, and Mirissa beach without wasting a single hour.'
    },
    {
      id: 'rev-5',
      name: 'Jonas Lindholm',
      country: 'Stockholm, Sweden',
      tourId: '15-day-ultimate-explorer',
      tourTitle: '15-Day Ultimate Coast-to-Coast Explorer',
      rating: 4,
      date: '2025-10-08',
      status: 'published',
      comment:
        'Adding Anuradhapura and Trincomalee made our trip unforgettable. Pigeon Island snorkeling was crystal clear. Only tiny wish: we wanted one extra day on the East Coast!'
    },
    {
      id: 'rev-6',
      name: 'Nadia Patel',
      country: 'Toronto, Canada',
      tourId: 'airport-transfer',
      tourTitle: 'Airport Transfer — CMB to Galle',
      rating: 5,
      date: '2025-09-19',
      status: 'published',
      comment:
        'Our flight landed 40 minutes late and our driver was still waiting calmly with cold water and a crisp nameboard. Exact fixed USD fare promised online — zero surprises.'
    }
  ],

  bookings: [
    {
      id: 'SPH-2026-1042',
      type: 'tour',
      itemId: '7-day-classic-ceylon',
      itemTitle: '7-Day Classic Ceylon Highlights',
      customerName: 'Sophie Laurent (Sample)',
      email: 'sophie.laurent@example.com',
      phone: '+33 6 12 34 56 78',
      country: 'France',
      date: '2026-12-28',
      guests: 2,
      hotelTier: 'Comfort 3–4★ Boutique Stays (B&B)',
      vehicle: 'Executive Sedan',
      totalUsd: 1656,
      amountDueNowUsd: 331,
      paymentSchedule: '20% Deposit',
      paymentMethod: 'Card (Test Sandbox)',
      status: 'confirmed',
      createdAt: '2026-12-18T09:15:00Z'
    },
    {
      id: 'SPH-2026-1043',
      type: 'transfer',
      itemId: 'galle',
      itemTitle: 'Airport Transfer: BIA → Galle Fort',
      customerName: 'Mark Henderson (Sample)',
      email: 'mark.h@example.com',
      phone: '+44 7700 900421',
      country: 'United Kingdom',
      date: '2026-12-30',
      guests: 4,
      vehicle: 'Toyota KDH High-Roof Van',
      flightNumber: 'UL504',
      totalUsd: 74,
      amountDueNowUsd: 74,
      paymentSchedule: 'Full Payment',
      paymentMethod: 'Pay on Arrival',
      status: 'pending',
      createdAt: '2026-12-19T14:40:00Z'
    }
  ],

  quotes: [
    {
      id: 'QT-2026-201',
      customerName: 'Elena & Thomas Weber (Sample)',
      email: 'elena.weber@example.com',
      whatsapp: '+49 170 5550192',
      country: 'Germany',
      arrivalDate: '2027-01-16',
      days: 10,
      guests: 2,
      budgetTier: 'Boutique 4★',
      interests: ['Culture & Heritage', 'Scenic Train', 'Wildlife Safari'],
      message: 'Celebrating our honeymoon in January — hoping for a quiet boutique stay near Ella and one private leopard safari.',
      status: 'new',
      createdAt: '2026-12-20T08:10:00Z'
    }
  ]
};
