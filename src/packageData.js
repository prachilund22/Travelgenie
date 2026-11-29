import { allDestinations } from './Destinations';

const durations = ['3 Days / 2 Nights', '4 Days / 3 Nights', '5 Days / 4 Nights', '6 Days / 5 Nights', '7 Days / 6 Nights'];

const hotelProfilesBySlug = {
  paris: { name: 'Le Bristol Paris', overview: 'A legendary Parisian retreat with elegant interiors, attentive service, and a privileged location near the city’s most celebrated landmarks. Guests can enjoy refined rooms, gourmet dining, and a polished atmosphere that makes every evening feel special.', amenities: ['Concierge service', 'Fine dining restaurant', 'Spa and wellness center', 'Fitness center', 'Luxury suites', 'Airport transfers'] },
  maldives: { name: 'The St. Regis Maldives Vommuli Resort', overview: 'An ultra-luxury island escape with private villas, crystal-clear lagoon views, and exceptional dining in a serene tropical setting. The resort combines barefoot luxury with world-class wellness, creating the perfect balance of privacy and indulgence.', amenities: ['Private villas', 'Butler service', 'Overwater dining', 'Spa and wellness', 'Infinity pool', 'Airport transfers'] },
  goa: { name: 'Taj Exotica Resort & Spa, Goa', overview: 'A beautiful beachfront resort offering tranquil suites, lush gardens, and calm sea views for a relaxing coastal stay. With its elegant design and peaceful surroundings, it is ideal for unwinding between beachside adventures and local exploration.', amenities: ['Beachfront access', 'Swimming pools', 'Spa and wellness', 'Water sports', 'Kids club', 'Airport transfers'] },
  dubai: { name: 'Burj Al Arab Jumeirah', overview: 'A world-famous luxury hotel known for its striking architecture, opulent suites, and flawless service in the heart of Dubai. The stay is defined by grand interiors, exceptional hospitality, and panoramic views that elevate every moment.', amenities: ['Private beach access', 'Butler service', 'Spa and wellness', 'Infinity pools', 'Fine dining venues', 'Airport transfers'] },
  bali: { name: 'Four Seasons Resort Bali at Saba', overview: 'A peaceful cliffside retreat with ocean views, refined suites, and a calming atmosphere for a restorative Bali holiday. The resort offers a mix of luxury, wellness, and serene coastal beauty that feels both exclusive and relaxing.', amenities: ['Ocean-view suites', 'Spa and wellness', 'Infinity pool', 'Beach club', 'Yoga pavilion', 'Airport transfers'] },
  singapore: { name: 'Marina Bay Sands', overview: 'A landmark stay with skyline views, modern comfort, and easy access to Singapore’s top attractions and dining spots. Its vibrant setting and upscale amenities make it a perfect base for a stylish city escape.', amenities: ['SkyPark pool', 'Casino', 'Spa and wellness', 'Fitness center', 'Fine dining', 'Airport transfers'] },
  london: { name: 'The Ritz London', overview: 'An iconic London address with timeless elegance, classic interiors, and a central location for sightseeing and shopping. This historic hotel brings together old-world charm, exceptional service, and a highly memorable stay.', amenities: ['Concierge service', 'Afternoon tea', 'Spa and wellness', 'Fitness center', 'Fine dining', 'Airport transfers'] },
  amritsar: { name: 'Hyatt Regency Amritsar', overview: 'A contemporary hotel offering comfortable rooms, warm hospitality, and convenient access to the city’s cultural highlights. It blends modern convenience with a welcoming atmosphere ideal for both leisure and city exploration.', amenities: ['Swimming pool', 'Fitness center', 'Business center', 'Spa and wellness', 'Multi-cuisine dining', 'Airport transfers'] },
  'himachal-pradesh': { name: 'Wildflower Hall, An Oberoi Resort', overview: 'A luxurious mountain retreat surrounded by pine forests and alpine views, perfect for a serene Himalayan escape. The property offers elegant comfort, dramatic scenery, and a peaceful ambiance that feels wonderfully removed from everyday life.', amenities: ['Mountain-view suites', 'Spa and wellness', 'Indoor pool', 'Fine dining', 'Butler service', 'Airport transfers'] },
  darjeeling: { name: 'Mayfair Darjeeling', overview: 'A charming hilltop stay with colonial character, cool mountain air, and sweeping views over the tea gardens. Its graceful setting and cozy interiors create an inviting atmosphere for a relaxing highland getaway.', amenities: ['Tea lounge', 'Room service', 'Mountain views', 'Garden seating', 'Restaurant', 'Airport transfers'] },
  manali: { name: 'The Himalayan', overview: 'A cozy yet refined mountain hotel offering peaceful surroundings and easy access to Manali’s scenic attractions. It provides a warm and comfortable retreat that suits travelers looking for comfort with a touch of local charm.', amenities: ['Mountain views', 'Restaurant', 'Room service', 'Heating', 'Bonfire experiences', 'Airport transfers'] },
  jaipur: { name: 'Rambagh Palace', overview: 'A royal palace hotel with grand architecture, lush gardens, and a timeless atmosphere that reflects Jaipur’s heritage. Every detail of the stay feels regal, from the stately courtyards to the serene luxury of the suites.', amenities: ['Swimming pool', 'Spa and wellness', 'Concierge service', 'Royal suites', 'Fine dining', 'Airport transfers'] },
  rajasthan: { name: 'Umaid Bhawan Palace', overview: 'A majestic heritage property known for its grandeur, regal interiors, and luxurious comforts in the desert landscape. The palace offers an unforgettable experience with opulent rooms, rich history, and exceptional hospitality.', amenities: ['Swimming pool', 'Spa and wellness', 'Concierge service', 'Library lounge', 'Fine dining', 'Airport transfers'] },
  kerala: { name: 'Kumarakom Lake Resort', overview: 'A serene lakeside retreat offering private villas, backwater views, and a calm atmosphere ideal for rest and leisure. The property is designed for slow mornings, scenic evenings, and a deeply relaxing stay by the water.', amenities: ['Private villas', 'Backwater cruises', 'Spa and wellness', 'Ayurveda treatments', 'Lakefront dining', 'Airport transfers'] },
  lonavala: { name: 'Fariyas Resort Lonavala', overview: 'A premium hill resort blending comfort, greenery, and scenic views for a relaxing getaway from the city. Its lush setting and well-appointed rooms make it a wonderful place to recharge and enjoy the fresh mountain air.', amenities: ['Swimming pool', 'Spa and wellness', 'Mountain views', 'Restaurant', 'Indoor games', 'Airport transfers'] },
  canada: { name: 'Fairmont Banff Springs', overview: 'A celebrated mountain resort with grand architecture, panoramic scenery, and a refined stay in the Canadian Rockies. The property offers a timeless blend of luxury, adventure, and unforgettable views.', amenities: ['Golf course', 'Spa and wellness', 'Indoor pool', 'Mountain views', 'Fine dining', 'Airport transfers'] },
  vietnam: { name: 'Four Seasons Resort Nam Hai, Hoi An', overview: 'A beautiful coastal resort combining luxury villas, lush landscapes, and peaceful beachside relaxation. It is a serene destination for travelers seeking elegance, comfort, and a quiet tropical escape.', amenities: ['Beachfront villas', 'Spa and wellness', 'Multiple pools', 'Fine dining', 'Bike rentals', 'Airport transfers'] },
  thailand: { name: 'Four Seasons Hotel Bangkok at Chao Phraya River', overview: 'A refined riverside stay with elegant rooms, excellent dining, and easy access to Bangkok’s cultural attractions. The hotel offers a polished experience with modern luxury and welcoming service.', amenities: ['Riverside pool', 'Spa and wellness', 'Fitness center', 'Fine dining', 'River views', 'Airport transfers'] },
  nainital: { name: 'The Naini Retreat', overview: 'A scenic hill retreat offering calm lake views, cozy interiors, and a peaceful base for exploring Nainital. This charming stay brings together comfort, nature, and a wonderfully relaxed atmosphere.', amenities: ['Lake views', 'Spa and wellness', 'Restaurant', 'Room service', 'Garden terrace', 'Airport transfers'] },
  japan: { name: 'Hoshinoya Tokyo', overview: 'A sophisticated urban sanctuary known for thoughtful design, exceptional service, and a calm retreat in the city. It offers a deeply relaxing stay while keeping travelers close to Tokyo’s vibrant culture.', amenities: ['Ryokan-style suites', 'Private bath', 'Spa and wellness', 'Concierge service', 'Fine dining', 'Airport transfers'] },
  italy: { name: 'Hotel de Russie', overview: 'A storied luxury hotel in Rome offering elegant rooms, world-class service, and prime access to the city’s historic sites. Its refined atmosphere and central location make it especially appealing for a memorable Roman escape.', amenities: ['Concierge service', 'Spa and wellness', 'Fitness center', 'Rooftop bar', 'Fine dining', 'Airport transfers'] },
  switzerland: { name: 'Bürgenstock Hotel & Alpine Spa', overview: 'A grand alpine retreat with lake views, wellness facilities, and a classic Swiss mountain atmosphere. It is ideal for travelers who want both restorative luxury and spectacular scenery.', amenities: ['Lake-view suites', 'Spa and wellness', 'Indoor pool', 'Golf course', 'Fine dining', 'Airport transfers'] },
  ooty: { name: 'Savoy - Ooty', overview: 'A heritage hill hotel offering comfortable rooms, colonial charm, and cool mountain air in the Nilgiris. The property creates a warm and nostalgic atmosphere for a peaceful hill retreat.', amenities: ['Mountain views', 'Restaurant', 'Garden seating', 'Tea lounge', 'Room service', 'Airport transfers'] },
  mussoorie: { name: 'The Sterling Mussoorie', overview: 'A well-loved hill resort with scenic views, spacious rooms, and a relaxed ambiance for a mountain getaway. Its comfortable setting makes it a pleasant choice for enjoying Mussoorie’s crisp air and landscapes.', amenities: ['Mountain views', 'Spa and wellness', 'Restaurant', 'Room service', 'Lounge area', 'Airport transfers'] },
  kedarnath: { name: 'The Himalayan', overview: 'A comfortable mountain stay that brings simple luxury and warm hospitality to your Himalayan journey. The hotel is designed to offer calm interiors and a reassuring sense of comfort after long days of travel.', amenities: ['Mountain views', 'Restaurant', 'Room service', 'Heating', 'Garden seating', 'Airport transfers'] },
  haridwar: { name: 'Hotel Ganga Kinare', overview: 'A peaceful riverside stay with a calm atmosphere and convenient access to Haridwar’s spiritual landmarks. The property offers a soothing environment that feels ideal for reflection and restful evenings.', amenities: ['River views', 'Restaurant', 'Temple access', 'Room service', 'Concierge service', 'Airport transfers'] },
  ujjain: { name: 'The Fern Residency Ujjain', overview: 'A comfortable city stay with modern amenities and a convenient base for exploring Ujjain’s temples and cultural sites. It blends practicality with a relaxed atmosphere, making it a strong choice for city sightseeing.', amenities: ['Swimming pool', 'Fitness center', 'Business center', 'Restaurant', 'Room service', 'Airport transfers'] },
  rishikesh: { name: 'The Ganga Kinare', overview: 'A serene riverside retreat that blends peaceful surroundings with easy access to Rishikesh’s yoga and adventure experiences. The stay offers a calm, restorative setting that complements both spiritual journeys and outdoor fun.', amenities: ['River views', 'Spa and wellness', 'Restaurant', 'Yoga sessions', 'Room service', 'Airport transfers'] },
};

const packageOverviewsBySlug = {
  paris: 'Discover Paris through elegant evenings, iconic landmarks, and leisurely café stops. This package balances world-famous sights with a refined stay in the heart of the city, giving you a truly romantic and memorable escape.',
  maldives: 'Enjoy a sun-soaked escape with turquoise waters, private villas, and spa-led relaxation. The itinerary is designed for slow mornings, ocean views, and memorable island dining, with every detail centered on calm luxury.',
  goa: 'Soak up Goa’s beaches, Portuguese charm, and vibrant nightlife with a relaxed pace. This package blends coastal leisure with local culture, food, and wellness for a lively yet soothing holiday.',
  dubai: 'Experience Dubai’s blend of luxury, skyline views, and desert glamour. From iconic attractions to premium stays, this trip is built for indulgence and modern adventure with a polished touch.',
  bali: 'Discover Bali’s tropical calm through beach clubs, rice terraces, and serene retreats. This package is ideal for travelers seeking a balance of relaxation, culture, and scenic beauty.',
  singapore: 'Explore Singapore’s futuristic skyline, lush gardens, and culinary scene. The journey offers a polished city escape with iconic attractions, seamless comfort, and plenty of style.',
  london: 'Step into London with royal landmarks, museum visits, and classic shopping streets. This package brings together timeless sightseeing, refined city living, and effortless charm.',
  amritsar: 'Experience the spiritual grandeur of Amritsar through the Golden Temple, local cuisine, and vibrant city culture. The trip is grounded in heritage, hospitality, and heartfelt experiences that stay with you long after the journey.',
  'himachal-pradesh': 'Travel through Himachal’s misty hills, pine forests, and mountain villages. This package focuses on scenic vistas, cozy stays, and calm high-altitude charm for a restful Himalayan break.',
  darjeeling: 'Enjoy Darjeeling’s tea gardens, colonial atmosphere, and panoramic mountain views. The trip is perfect for travelers who love cool weather, scenic trains, and slow afternoons with a touch of nostalgia.',
  manali: 'Discover Manali’s snow-draped landscapes, river views, and mountain adventure. This package pairs scenic stays with a laid-back Himalayan experience and plenty of fresh air.',
  jaipur: 'Immerse yourself in Jaipur’s royal heritage, palaces, and colorful bazaars. The itinerary captures the grandeur of the Pink City with comfort, culture, and a sense of regal charm.',
  rajasthan: 'Journey through Rajasthan’s forts, desert landscapes, and majestic palaces. This package brings together adventure, history, and luxury in the state’s most iconic destinations for a truly grand experience.',
  kerala: 'Experience Kerala’s backwaters, lush greenery, and serene coastlines. The trip is designed for unwinding in nature while enjoying local food, traditional hospitality, and peaceful views.',
  lonavala: 'Enjoy a refreshing escape to Lonavala’s misty hills, waterfalls, and scenic viewpoints. This package is ideal for a short break filled with greenery, relaxation, and easygoing adventures.',
  canada: 'Discover Canada’s dramatic Rockies with alpine scenery, lake views, and outdoor adventure. The package is crafted for travelers who want a premium mountain experience surrounded by natural beauty.',
  vietnam: 'Explore Vietnam’s coastline, cuisine, and cultural richness through a relaxed itinerary. This package blends beach time, heritage, and scenic travel into a balanced and memorable journey.',
  thailand: 'Enjoy Thailand’s lively culture, temple visits, and vibrant city life. This package offers a mix of comfort, food, and memorable sightseeing with a warm local feel.',
  nainital: 'Relax by Nainital’s lakeside charm with colonial streets, hill views, and peaceful evenings. The package centers on calm surroundings, easygoing exploration, and a soothing mountain atmosphere.',
  japan: 'Discover Japan’s blend of tradition and modern elegance through cities, culture, and thoughtful stays. This itinerary offers a refined experience of iconic landmarks, hidden gems, and seamless comfort.',
  italy: 'Experience Italy through Rome’s timeless landmarks, cuisine, and rich history. The trip is designed for travelers who want elegance, art, and memorable city moments in a classic setting.',
  switzerland: 'Enjoy Switzerland’s alpine beauty, crystal-clear lakes, and world-class mountain resorts. This package is made for scenic train journeys, fresh air, and luxury stays in breathtaking surroundings.',
  ooty: 'Escape to Ooty’s cool climate, tea estates, and misty hills. The package offers a peaceful retreat with heritage charm, scenic views, and a gentle pace.',
  mussoorie: 'Discover Mussoorie’s hilltop views, cozy cafés, and verdant landscapes. This trip is perfect for a refreshing getaway with classic mountain atmosphere and plenty of calm.',
  kedarnath: 'Take a spiritual and scenic journey to Kedarnath with tranquil mountain views and sacred surroundings. The package focuses on devotion, simplicity, and Himalayan beauty for a meaningful pilgrimage.',
  haridwar: 'Experience Haridwar’s sacred riverfront, temples, and spiritual atmosphere. This itinerary offers a calm and meaningful journey centered on tradition, reflection, and peaceful evenings.',
  ujjain: 'Explore Ujjain’s spiritual heritage, ancient temples, and vibrant local culture. The package offers a thoughtful journey through one of India’s most revered cities, rich in history and devotion.',
  rishikesh: 'Enjoy Rishikesh for its riverside calm, yoga retreats, and adventure vibes. This package blends serenity, spirituality, and outdoor experiences into a refreshing getaway.',
};

function buildPackageDetails(item, index) {
  const duration = durations[index % durations.length];
  const durationMultiplier = {
    '3 Days / 2 Nights': 0.9,
    '4 Days / 3 Nights': 1,
    '5 Days / 4 Nights': 1.15,
    '6 Days / 5 Nights': 1.3,
    '7 Days / 6 Nights': 1.45,
  };
  const basePrices = {
    paris: 54999,
    maldives: 89999,
    goa: 28999,
    dubai: 69999,
    bali: 33999,
    singapore: 47999,
    london: 58999,
    amritsar: 24999,
    'himachal-pradesh': 37999,
    darjeeling: 26999,
    manali: 28999,
    jaipur: 32999,
    rajasthan: 44999,
    kerala: 34999,
    lonavala: 23999,
    canada: 74999,
    vietnam: 31999,
    thailand: 34999,
    nainital: 24999,
    japan: 64999,
    italy: 69999,
    switzerland: 84999,
    ooty: 21999,
    mussoorie: 23999,
    kedarnath: 27999,
    haridwar: 20999,
    ujjain: 19999,
    rishikesh: 23999,
  };
  const priceValue = Math.round((basePrices[item.slug] || 24999) * (durationMultiplier[duration] || 1));
  const price = `₹${priceValue.toLocaleString('en-IN')}`;

  const itineraryTemplates = [
    {
      title: `Arrival in ${item.name}`,
      description: `Arrive at your destination, transfer to your hotel, and enjoy a relaxed welcome evening with local cuisine.`,
    },
    {
      title: `Signature ${item.name} tour`,
      description: `Explore the top attractions, stroll through iconic neighborhoods, and enjoy a guided local experience.`,
    },
    {
      title: `Local culture & adventure`,
      description: `Spend the day discovering hidden gems, authentic food, and unforgettable activities designed for this destination.`,
    },
    {
      title: `Relaxation & sightseeing`,
      description: `Enjoy a comfortable morning at your hotel followed by leisure time to explore on your own or join an optional excursion.`,
    },
    {
      title: `More to discover in ${item.name}`,
      description: `Enjoy another day at your own pace with time for local experiences, optional excursions, and a relaxed evening.`,
    },
    {
      title: `A final full day in ${item.name}`,
      description: `Use your final full day for a favorite attraction, local shopping, or a leisurely experience before departure.`,
    },
    {
      title: 'Departure',
      description: `Check out from the hotel and transfer to the airport or station with a final travel briefing and memories to take home.`,
    },
  ];
  const dayCount = Number.parseInt(duration, 10);
  const itinerary = [
    itineraryTemplates[0],
    ...itineraryTemplates.slice(1, dayCount - 1),
    itineraryTemplates[itineraryTemplates.length - 1],
  ].map((day, index) => ({ ...day, day: `Day ${index + 1}` }));

  return {
    ...item,
    duration,
    price,
    rating: 4.6 + ((index % 5) * 0.1),
    overview: packageOverviewsBySlug[item.slug] || `Experience ${item.name} with a well-planned itinerary that includes comfortable stays, local highlights, and guided support throughout your trip.`,
    itinerary,
    inclusions: [
      'Luxury hotel accommodation with daily breakfast',
      'Airport pickup and drop-off with private transfers',
      'Guided sightseeing tours with entry tickets',
      'Welcome dinner and one signature local dining experience',
      'Comfortable private transport for all city excursions',
      '24/7 travel concierge support throughout the trip',
      'Travel insurance assistance and on-ground help',
      'Free Wi-Fi access and hotel amenities included',
    ],
    exclusions: [
      'International or domestic airfare',
      'Visa fees, travel taxes, and government levies',
      'Personal expenses such as laundry, minibar, and phone calls',
      'Optional excursions or activities not mentioned in the itinerary',
      'Tips and gratuities for local staff or guides',
      'Meals and drinks not specified under inclusions',
    ],
    hotels: [
      {
        ...hotelProfilesBySlug[item.slug],
        overview: hotelProfilesBySlug[item.slug]?.overview || `A refined urban retreat featuring elegant rooms, rooftop dining, and a prime location close to the city's top attractions. Designed for comfort and convenience, it offers a relaxing base for sightseeing, dining, and leisure after each day of travel.`,
      },
    ],
    packageDetails: {
      destination: item.name,
      travelers: '2 Adults',
      packageType: 'Couple Friendly',
      meals: 'Breakfast & Dinner',
      transfers: 'Private Cab',
      checkIn: '10 May 2025',
      checkOut: '14 May 2025',
    },
  };
}

const packageDetailsBySlug = allDestinations.reduce((acc, item, index) => {
  acc[item.slug] = buildPackageDetails(item, index);
  return acc;
}, {});

export const allPackages = Object.values(packageDetailsBySlug);

export function getPackageBySlug(slug) {
  return packageDetailsBySlug[slug];
}
