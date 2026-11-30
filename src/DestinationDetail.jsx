import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCurrentAccount } from './authStorage';
import { recordRecentlyViewedDestination } from './profileData';
import top1 from './assets/top1.jpeg';
import top2 from './assets/top2.jpeg';
import top3 from './assets/top3.jpeg';
import top4 from './assets/top4.jpeg';
import top5 from './assets/top5.jpeg';
import top6 from './assets/top6.jpeg';
import top7 from './assets/top7.jpeg';
import top8 from './assets/top8.jpeg';
import top9 from './assets/top9.jpeg';
import top10 from './assets/top10.jpeg';
import top11 from './assets/top11.jpeg';
import top12 from './assets/top12.jpeg';
import top13 from './assets/top13.jpeg';
import top14 from './assets/top14.jpeg';
import top15 from './assets/top15.jpeg';
import top16 from './assets/top16.jpeg';
import top17 from './assets/top17.jpeg';
import top18 from './assets/top18.jpeg';
import top19 from './assets/top19.jpeg';
import top20 from './assets/top20.jpeg';
import top21 from './assets/top21.jpeg';
import top22 from './assets/top22.jpeg';
import top23 from './assets/top23.jpeg';
import top24 from './assets/top24.jpeg';
import top25 from './assets/top25.jpeg';
import top26 from './assets/top26.jpeg';
import top27 from './assets/top27.jpeg';
import top28 from './assets/top28.jpeg';

export const destinationDetails = {
  paris: {
    name: 'Paris',
    tagline: 'City of Love',
    image: top1,
    overview: 'Paris blends art, romance, and history in a timeless urban escape. From iconic landmarks to elegant cafés, every street is full of inspiration.',
    idealDays: '4-5 days',
    bestTime: 'April to June and September to October for mild weather and smaller crowds.',
    highlights: ['Eiffel Tower evening view', 'Seine river cruise', 'Louvre and Musée d’Orsay', 'Hidden cafés in Le Marais'],
    attractions: ['Eiffel Tower', 'Louvre Museum', 'Montmartre & Sacré-Cœur', 'Notre-Dame Cathedral', 'Tuileries Garden'],
    food: ['Croissants at a corner boulangerie', 'Dinner at a classic bistro', 'Crêpes in the Latin Quarter', 'Wine and cheese tasting'],
    stay: ['Boutique hotel in Le Marais', 'Riverfront hotel near the Seine', 'Stylish stay in Saint-Germain'],
    tips: ['Buy museum tickets in advance', 'Use the Metro for quick city travel', 'Reserve dinner for peak evenings', 'Explore small streets after sundown'],
  },
  maldives: {
    name: 'Maldives',
    tagline: 'Island Luxury',
    image: top2,
    overview: 'The Maldives offers crystalline waters, private overwater bungalows, and luxurious island resorts for the ultimate ocean escape.',
    idealDays: '5-7 days',
    bestTime: 'November to April for calm seas and sunny skies.',
    highlights: ['Overwater villa sunset', 'Snorkeling with manta rays', 'Spa on the beach', 'Private sandbank dinner'],
    attractions: ['House reef snorkeling', 'Sunset dolphin cruise', 'Underwater restaurant dining', 'Seaplane island transfers'],
    food: ['Fresh seafood platters', 'Tropical fruit breakfasts', 'Sunset cocktails by the water', 'Curry and Maldivian local dishes'],
    stay: ['Luxury overwater villa', 'Private island resort', 'Boutique beach bungalow'],
    tips: ['Pack reef-safe sunscreen', 'Book water activities early', 'Carry local cash for island shops', 'Take a morning boat ride for marine life'],
  },
  goa: {
    name: 'Goa',
    tagline: 'Beach Escape',
    image: top3,
    overview: 'Goa blends golden beaches, vibrant markets, and Portuguese heritage into a sun-soaked getaway with laid-back energy.',
    idealDays: '5-6 days',
    bestTime: 'November to February for cool evenings and beach weather.',
    highlights: ['Beach hopping', 'Old Goa churches', 'Night markets', 'Water sports at Calangute'],
    attractions: ['Baga Beach', 'Anjuna Flea Market', 'Basilica of Bom Jesus', 'Sunset at Chapora Fort'],
    food: ['Goan seafood curry', 'Cashew feni tasting', 'Beach shacks serving fresh fish', 'Local bebinca dessert'],
    stay: ['Beachfront resort in North Goa', 'Quiet villa in South Goa', 'Boutique guesthouse near Anjuna'],
    tips: ['Rent a scooter for coastal exploration', 'Expect lively beach parties on weekends', 'Try local Goan specialties at small cafés', 'Carry a sarong for temple visits'],
  },
  dubai: {
    name: 'Dubai',
    tagline: 'Desert Glamour',
    image: top4,
    overview: 'Dubai delivers futuristic skylines, luxury shopping, and desert adventures in a bold city built for modern explorers.',
    idealDays: '4-5 days',
    bestTime: 'November to March for cooler temperatures and outdoor experiences.',
    highlights: ['Burj Khalifa sunset view', 'Desert safari with dinner', 'Souk shopping', 'World-class dining'],
    attractions: ['Burj Khalifa', 'Dubai Mall', 'Dubai Marina', 'Al Fahidi historic district'],
    food: ['Fine dining with skyline views', 'Street-style shawarma', 'Traditional Emirati mezze', 'Fresh juice in Al Seef'],
    stay: ['Luxury downtown hotel', 'Beach resort on JBR', 'Boutique hotel in Al Seef'],
    tips: ['Plan outdoor activities for mornings or evenings', 'Respect local dress guidelines in public places', 'Book advance tickets for Burj Khalifa', 'Use the metro for efficient transport'],
  },
  bali: {
    name: 'Bali',
    tagline: 'Tropical Calm',
    image: top5,
    overview: 'Bali combines lush rice terraces, spiritual temples, and surfer beaches into a peaceful island retreat.',
    idealDays: '6-8 days',
    bestTime: 'April to October for dry, sunny weather.',
    highlights: ['Ubud rice terraces', 'Sunrise at Mount Batur', 'Beach clubs in Seminyak', 'Temple rituals at sunset'],
    attractions: ['Tegallalang Rice Terrace', 'Uluwatu Temple', 'Sacred Monkey Forest', 'Seminyak beach clubs'],
    food: ['Balinese babi guling', 'Fresh seafood at Jimbaran', 'Organic cafés in Ubud', 'Traditional local market snacks'],
    stay: ['Private villa with pool', 'Beach resort in Seminyak', 'Eco-lodge in Ubud'],
    tips: ['Rent a scooter for short island travel', 'Respect temple dress codes', 'Stay hydrated while exploring inland', 'Bring comfortable sandals for rice terrace walks'],
  },
  singapore: {
    name: 'Singapore',
    tagline: 'Where Dreams Shine',
    image: top6,
    overview: 'Singapore offers a futuristic cityscape, lush gardens, and world-class dining inside a compact yet vibrant island nation.',
    idealDays: '3-4 days',
    bestTime: 'February to April for warm weather and lighter crowds.',
    highlights: ['Gardens by the Bay', 'Hawker center feasts', 'Marina Bay light show', 'Chinatown heritage walks'],
    attractions: ['Gardens by the Bay', 'Marina Bay Sands SkyPark', 'Sentosa Island', 'Jewel Changi'],
    food: ['Char kway teow', 'Chili crab', 'Hainanese chicken rice', 'Laksa and kopi'],
    stay: ['Boutique hotel in Chinatown', 'Luxury stay near Marina Bay', 'Traveler-friendly hostel in Little India'],
    tips: ['Purchase an EZ-Link card for transport', 'Respect local laws on littering', 'Visit hawker centers for budget dining', 'Explore before sunset for cooler walks'],
  },
  london: {
    name: 'London',
    tagline: 'Timeless Beauty Awaits',
    image: top7,
    overview: 'London blends history, theatre, and royal landmarks across charming neighborhoods and world-class museums.',
    idealDays: '4-6 days',
    bestTime: 'May to September for milder weather and parks in bloom.',
    highlights: ['West End theatre night', 'River Thames walk', 'Historic markets', 'Royal palace ceremonies'],
    attractions: ['Tower of London', 'British Museum', 'Westminster Abbey', 'Camden Market'],
    food: ['Afternoon tea', 'Fish and chips', 'Sunday roast', 'Global dishes at Borough Market'],
    stay: ['Boutique hotel in Covent Garden', 'Elegant stay in Kensington', 'Riverfront hotel near Southbank'],
    tips: ['Buy an Oyster card for transport', 'Book theatre tickets early', 'Explore neighborhoods by foot', 'Take a river cruise for city views'],
  },
  amritsar: {
    name: 'Amritsar',
    tagline: 'Golden Serenity',
    image: top8,
    overview: 'Amritsar is home to the golden glow of the Golden Temple and a peaceful spiritual atmosphere with rich Punjabi hospitality.',
    idealDays: '2-3 days',
    bestTime: 'October to March for cool, pleasant weather.',
    highlights: ['Golden Temple visit at dawn', 'Amritsar food street', 'Wagah border ceremony', 'Local Punjabi culture'],
    attractions: ['Golden Temple', 'Jallianwala Bagh', 'Wagah Border', 'Local markets'],
    food: ['Amritsari kulcha', 'Lassi', 'Chole bhature', 'Punjabi sweets'],
    stay: ['Hotel near Golden Temple', 'Boutique heritage property', 'Comfortable city center hotel'],
    tips: ['Respect temple dress codes', 'Visit early morning to see the temple in golden light', 'Try local street food midday', 'Explore nearby bazaars for handicrafts'],
  },
  'himachal-pradesh': {
    name: 'Himachal Pradesh',
    tagline: 'Mountain Paradise',
    image: top9,
    overview: 'Himachal Pradesh offers crisp mountain air, lush valleys, and peaceful hill towns ideal for scenic retreats.',
    idealDays: '7-10 days',
    bestTime: 'March to June and September to November for clear skies and outdoor hikes.',
    highlights: ['Snow-capped peaks', 'River valley treks', 'Traditional mountain villages', 'Tea garden views'],
    attractions: ['Shimla Mall Road', 'Dharamshala', 'Manali', 'Kasol'],
    food: ['Himachali siddu', 'Chha Gosht', 'Local tea and bakery treats', 'Simple mountain cuisine'],
    stay: ['Cozy mountain homestay', 'Hilltop guesthouse', 'Boutique forest resort'],
    tips: ['Pack warm layers at altitude', 'Take short hikes around each town', 'Respect local mountain etiquette', 'Book transport ahead in peak season'],
  },
  darjeeling: {
    name: 'Darjeeling',
    tagline: 'Tea Paradise',
    image: top10,
    overview: 'Darjeeling charms with misty tea gardens, toy train rides, and peaceful mountain views far from the city rush.',
    idealDays: '3-4 days',
    bestTime: 'March to May and September to November for cool, crisp days.',
    highlights: ['Sunrise over Kanchenjunga', 'Tea estate tours', 'Toy train journey', 'Relaxing mountain walks'],
    attractions: ['Tiger Hill', 'Batasia Loop', 'Tea gardens', 'Padmaja Naidu Himalayan Zoological Park'],
    food: ['Local Tibetan momos', 'Darjeeling tea tastings', 'Street-side snacks', 'Comforting noodle bowls'],
    stay: ['Tea garden cottages', 'Hillside boutique hotel', 'Heritage guesthouse near Mall Road'],
    tips: ['Carry warm clothes for mornings', 'Book the Toy Train tickets in advance', 'Sip teas right at the estates', 'Plan a slower-paced itinerary for altitude rest'],
  },
  manali: {
    name: 'Manali',
    tagline: 'Snowy Escape',
    image: top11,
    overview: 'Manali offers mountain adventure, snowy slopes, and scenic river valleys for a refreshing escape in the Himalaya.',
    idealDays: '4-6 days',
    bestTime: 'October to February for snow and March to June for clear mountain weather.',
    highlights: ['River rafting in summer', 'Snow sports in winter', 'Hill station charm', 'Nearby valley hikes'],
    attractions: ['Rohtang Pass', 'Hadimba Temple', 'Solang Valley', 'Manu Market'],
    food: ['Local Himachali cuisine', 'Hot pakoras', 'Fresh mountain bakery items', 'Warm chai'],
    stay: ['Mountain view cottage', 'Riverside resort', 'Snow-facing hotel'],
    tips: ['Check road access for high passes', 'Carry all-weather gear', 'Pre-book adventures during holiday season', 'Try local trout dishes'],
  },
  jaipur: {
    name: 'Jaipur',
    tagline: 'Royal Grandeur',
    image: top12,
    overview: 'Jaipur brings royal palaces, pink sandstone forts, and vibrant bazaars into a majestic Rajasthan experience.',
    idealDays: '3-4 days',
    bestTime: 'October to March for cooler daytime temperatures.',
    highlights: ['Fort and palace tours', 'Colorful markets', 'Rajasthani cuisine', 'Heritage performances'],
    attractions: ['Amber Fort', 'City Palace', 'Hawa Mahal', 'Jal Mahal'],
    food: ['Rajasthani thali', 'Dal baati churma', 'Laal maas', 'Street-side kachoris'],
    stay: ['Heritage haveli hotel', 'Luxury palace property', 'Boutique guesthouse in the old city'],
    tips: ['Hire a guide for palace history', 'Visit markets in the late afternoon', 'Dress for warm days and cool nights', 'Enjoy a rooftop dinner with views'],
  },
  rajasthan: {
    name: 'Rajasthan',
    tagline: 'Royal Desert Charm',
    image: top13,
    overview: 'Rajasthan offers enchanting desert fortresses, ancient palaces, and rich cultural traditions across its grand cities.',
    idealDays: '7-9 days',
    bestTime: 'October to March for pleasant desert weather.',
    highlights: ['Desert safaris', 'Heritage palace hotels', 'Cultural dance shows', 'Colorful bazaars'],
    attractions: ['Udaipur Lakes', 'Jaisalmer Fort', 'Pushkar', 'Mehrangarh Fort'],
    food: ['Dal baati churma', 'Gatte ki sabzi', 'Laal maas', 'Fresh lassi'],
    stay: ['Palace hotel in Udaipur', 'Sand dunes camp in Jaisalmer', 'Heritage haveli in Jodhpur'],
    tips: ['Carry sun protection', 'Travel early in the morning for desert tours', 'Book heritage hotels in advance', 'Explore cities by horse carriage or cycle rickshaw'],
  },
  kerala: {
    name: 'Kerala',
    tagline: "Nature's Paradise",
    image: top14,
    overview: 'Kerala is known for lush backwaters, serene beaches, and spice-scented hill stations in a relaxed tropical setting.',
    idealDays: '5-7 days',
    bestTime: 'September to March for pleasant humidity and clear skies.',
    highlights: ['Houseboat cruise', 'Tea estate walks', 'Ayurvedic wellness', 'Beach calm'],
    attractions: ['Alleppey backwaters', 'Munnar tea gardens', 'Kovalam beach', 'Fort Kochi streets'],
    food: ['Kerala seafood curry', 'Appam and stew', 'Banana leaf meals', 'Toddy shop snacks'],
    stay: ['Houseboat on the backwaters', 'Tea estate resort', 'Beachfront villa'],
    tips: ['Book houseboats early', 'Try a traditional Ayurvedic massage', 'Explore local markets for spices', 'Use a canoe ride for smaller canal villages'],
  },
  lonavala: {
    name: 'Lonavala',
    tagline: 'Monsoon Magic',
    image: top15,
    overview: 'Lonavala is a refreshing hill station famous for waterfalls, misty valleys, and scenic drives during monsoon season.',
    idealDays: '2-3 days',
    bestTime: 'June to September for lush rains and dramatic waterfalls.',
    highlights: ['Waterfall hikes', 'Hill station panoramas', 'Fresh chikki treats', 'Drive through green valleys'],
    attractions: ['Bhushi Dam', 'Tiger Point', 'Lohagad Fort', 'Karla Caves'],
    food: ['Chikki and fudge', 'Hot bhajiya', 'Maharashtrian thali', 'Tea with snacks'],
    stay: ['Hillside resort', 'Cozy guesthouse', 'Boutique nature lodge'],
    tips: ['Carry rain gear', 'Avoid weekend crowds if possible', 'Enjoy early morning misty views', 'Taste local snack specialties'],
  },
  canada: {
    name: 'Canada',
    tagline: 'Wild Wonders',
    image: top16,
    overview: 'Canada offers sweeping natural landscapes, crisp mountain air, and friendly cities that are perfect for adventurous travelers.',
    idealDays: '8-10 days',
    bestTime: 'June to September for warmer weather and clear outdoor conditions.',
    highlights: ['Mountain road trips', 'National park hikes', 'City culture in Vancouver', 'Scenic lakeside vistas'],
    attractions: ['Banff National Park', 'Whistler', 'Niagara Falls', 'Toronto waterfront'],
    food: ['Maple desserts', 'Seafood on the coast', 'Local craft beer', 'Poutine'],
    stay: ['Mountain lodge', 'Coastal resort', 'Urban boutique hotel'],
    tips: ['Book national park passes ahead', 'Layer for changing mountain weather', 'Rent a car for road trips', 'Explore local markets and cafés'],
  },
  vietnam: {
    name: 'Vietnam',
    tagline: 'Hidden Paradise',
    image: top17,
    overview: 'Vietnam blends emerald rice terraces, energetic cities, and flavorful street food into a memorable Southeast Asian journey.',
    idealDays: '7-9 days',
    bestTime: 'February to April or August to October for pleasant weather and festivals.',
    highlights: ['Halong Bay cruise', 'Hanoi street food', 'Hoi An lantern nights', 'Sapa mountain treks'],
    attractions: ['Halong Bay', 'Hanoi Old Quarter', 'Hoi An Ancient Town', 'Sapa rice terraces'],
    food: ['Pho and banh mi', 'Fresh spring rolls', 'Street-side coffee', 'Local seafood dishes'],
    stay: ['Riverside hotel in Hanoi', 'Boutique Hoi An stay', 'Hill station lodge in Sapa'],
    tips: ['Try coffee at local cafés', 'Take a boat trip through limestone karsts', 'Shop at artisanal lantern stores', 'Respect temple customs'],
  },
  thailand: {
    name: 'Thailand',
    tagline: 'Land of Smiles',
    image: top18,
    overview: 'Thailand offers vibrant street life, tranquil island beaches, and rich cultural landmarks with warm hospitality.',
    idealDays: '6-8 days',
    bestTime: 'November to February for cooler, dry weather.',
    highlights: ['Bangkok temples', 'Island beaches', 'Floating markets', 'Thai street cooking'],
    attractions: ['Grand Palace', 'Phi Phi Islands', 'Chiang Mai temples', 'Floating markets'],
    food: ['Pad Thai', 'Green curry', 'Mango sticky rice', 'Street food from markets'],
    stay: ['Riverside boutique hotel', 'Beach bungalow', 'Chiang Mai guesthouse'],
    tips: ['Dress respectfully for temples', 'Take a cooking class', 'Use taxis or tuk-tuks carefully', 'Sample fresh fruit from markets'],
  },
  nainital: {
    name: 'Nainital',
    tagline: 'Lakeside Bliss',
    image: top19,
    overview: 'Nainital is a charming lakeside town in the Himalayas, known for boating, scenic viewpoints, and relaxed mountain air.',
    idealDays: '2-3 days',
    bestTime: 'March to June and September to November for clear views.',
    highlights: ['Boat ride on Naini Lake', 'Mall Road strolls', 'Hillside viewpoints', 'Local lakeside cafés'],
    attractions: ['Naini Lake', 'Snow View Point', 'Naina Devi Temple', 'Tiffin Top'],
    food: ['Street-side momos', 'Lakefront snacks', 'Local Kumaoni dishes', 'Hot tea by the shore'],
    stay: ['Lakeside hotel', 'Hillside cottage', 'Budget guesthouse near the lake'],
    tips: ['Start early to catch sunrise', 'Carry warm layers for evenings', 'Take the cable car for views', 'Enjoy a peaceful boat ride'],
  },
  japan: {
    name: 'Japan',
    tagline: 'Timeless Wonders',
    image: top20,
    overview: 'Japan blends ancient tradition with cutting-edge cities, featuring serene gardens, historic temples, and refined cuisine.',
    idealDays: '7-10 days',
    bestTime: 'March to May for cherry blossom season, and October to November for autumn leaves.',
    highlights: ['Cherry blossoms in spring', 'Temple gardens', 'Modern city districts', 'Traditional ryokan stays'],
    attractions: ['Tokyo', 'Kyoto temples', 'Osaka food streets', 'Mount Fuji views'],
    food: ['Sushi', 'Ramen', 'Kaiseki meals', 'Street takoyaki'],
    stay: ['Traditional ryokan', 'City luxury hotel', 'Quiet guesthouse in Kyoto'],
    tips: ['Purchase a rail pass if traveling widely', 'Follow local etiquette', 'Try a tea ceremony', 'Book accommodations early for peak season'],
  },
  italy: {
    name: 'Italy',
    tagline: 'Eternal Beauty',
    image: top21,
    overview: 'Italy is an art-filled destination of historic cities, scenic coasts, and world-famous food experiences.',
    idealDays: '7-9 days',
    bestTime: 'April to June and September to October for mild weather and smaller crowds.',
    highlights: ['Ancient ruins', 'Coastal drives', 'Culinary delights', 'Art museum tours'],
    attractions: ['Rome Colosseum', 'Venice canals', 'Florence Uffizi', 'Amalfi Coast'],
    food: ['Pizza', 'Pasta', 'Gelato', 'Regional wines'],
    stay: ['Historic city center hotel', 'Countryside villa', 'Seaside guesthouse'],
    tips: ['Book museum tickets in advance', 'Take leisurely piazza strolls', 'Enjoy a long café breakfast', 'Stay hydrated while exploring in summer'],
  },
  switzerland: {
    name: 'Switzerland',
    tagline: 'Alpine Dreams',
    image: top22,
    overview: 'Switzerland offers alpine peaks, pristine lakes, and charming villages in a picture-perfect mountain country.',
    idealDays: '6-8 days',
    bestTime: 'June to September for hiking, and December to March for skiing.',
    highlights: ['Glacier panoramas', 'Mountain train journeys', 'Lakeside villages', 'Swiss chocolate and cheese'],
    attractions: ['Zermatt', 'Lucerne', 'Interlaken', 'Jungfraujoch'],
    food: ['Raclette', 'Fondue', 'Swiss chocolate', 'Fresh alpine cheese'],
    stay: ['Mountain chalet', 'Lakeside hotel', 'Scenic resort in the Alps'],
    tips: ['Use scenic trains for mountain routes', 'Keep layers for temperature changes', 'Book alpine activities in advance', 'Try local pastries for breakfast'],
  },
  ooty: {
    name: 'Ooty',
    tagline: 'Queen of Hills',
    image: top23,
    overview: 'Ooty is a serene hill station with lush tea estates, botanical gardens, and charming colonial architecture.',
    idealDays: '2-3 days',
    bestTime: 'April to June and September to November for cool, pleasant weather.',
    highlights: ['Tea garden walks', 'Botanical gardens', 'Toy train rides', 'Mountaintop viewpoints'],
    attractions: ['Ooty Lake', 'Botanical Gardens', 'Doddabetta Peak', 'Rose Garden'],
    food: ['Local homemade chocolates', 'South Indian breakfast fare', 'Tea and snacks at estates', 'Fresh vegetable dishes'],
    stay: ['Hilltop cottage', 'Lakeside resort', 'Tea estate guesthouse'],
    tips: ['Carry cool-weather clothes', 'Take the Nilgiri Mountain Railway', 'Book a lake boat ride', 'Enjoy a leisurely walk through gardens'],
  },
  mussoorie: {
    name: 'Mussoorie',
    tagline: 'Cloud Paradise',
    image: top24,
    overview: 'Mussoorie is a misty mountain retreat known for its scenic walks, waterfalls, and charming hillside streets.',
    idealDays: '2-3 days',
    bestTime: 'March to June and September to November for pleasant weather.',
    highlights: ['Hill station charm', 'Waterfall hikes', 'Sunset points', 'Vintage cafes'],
    attractions: ['Kempty Falls', 'Gun Hill', 'Camel’s Back Road', 'Lal Tibba'],
    food: ['Local bakery treats', 'Street-side snacks', 'Warm chai with views', 'North Indian thali'],
    stay: ['Boutique hillside hotel', 'Cozy guesthouse', 'Resort with mountain views'],
    tips: ['Explore early morning for crisp air', 'Carry warm layers at night', 'Enjoy slow walks along the ridge road', 'Try local street food on Mall Road'],
  },
  kedarnath: {
    name: 'Kedarnath',
    tagline: 'Journey to Faith',
    image: top25,
    overview: 'Kedarnath is a sacred Himalayan pilgrimage destination surrounded by rugged peaks and spiritual tranquility.',
    idealDays: '4-5 days',
    bestTime: 'May to June and September to October when pilgrimage access is open.',
    highlights: ['Spiritual mountain temple', 'Alpine scenery', 'Peaceful pilgrim energy', 'High-altitude treks'],
    attractions: ['Kedarnath Temple', 'Bhairavnath Temple', 'Chorabari Tal', 'Sonprayag'],
    food: ['Simple sattvic meals at guesthouses', 'Hot soups and tea', 'Local aloo puri', 'Protective high-altitude snacks'],
    stay: ['Guesthouses near the temple', 'Pilgrim rest houses', 'Basic mountain lodges'],
    tips: ['Prepare for high-altitude climate', 'Carry warm layers and trekking shoes', 'Respect temple norms', 'Stay hydrated and take it slow'],
  },
  haridwar: {
    name: 'Haridwar',
    tagline: 'Divine Peace',
    image: top26,
    overview: 'Haridwar is a sacred riverside city known for spiritual rituals, Ganga aarti, and pilgrim traditions.',
    idealDays: '2-3 days',
    bestTime: 'October to March for cool evenings and festival celebrations.',
    highlights: ['Ganga aarti at Har Ki Pauri', 'Pilgrim boat rides', 'Historic temples', 'Spiritual atmosphere'],
    attractions: ['Har Ki Pauri', 'Mansa Devi Temple', 'Chandi Devi Temple', 'Ganga Beach'],
    food: ['Prasad and local snacks', 'Simple vegetarian fare', 'Sweet jalebi and samosas', 'Flavored chai by the river'],
    stay: ['Riverfront guesthouse', 'Pilgrim-friendly hotel', 'Budget inn near the ghats'],
    tips: ['Attend Ganga aarti at sunset', 'Respect ritual customs', 'Visit quiet spots early morning', 'Wear comfortable shoes for temple walks'],
  },
  ujjain: {
    name: 'Ujjain',
    tagline: 'Feel Your Inner Peace',
    image: top27,
    overview: 'Ujjain is a revered spiritual city on the banks of the Shipra River, known for ancient temples and sacred rituals.',
    idealDays: '2-3 days',
    bestTime: 'October to March for comfortable exploring weather.',
    highlights: ['Sacred river ceremonies', 'Historic temples', 'Quiet spiritual walks', 'Traditional pilgrim rituals'],
    attractions: ['Mahakaleshwar Temple', 'Kumbh Mela grounds', 'Ram Ghat', 'Harsiddhi Temple'],
    food: ['Simple vegetarian pilgrim meals', 'Local sweets', 'Tea with snacks', 'Traditional kachori and jalebi'],
    stay: ['Temple guesthouse', 'Pilgrim lodge', 'Simple city hotel'],
    tips: ['Visit early morning for calm ghats', 'Respect temple dress codes', 'Stay hydrated during summer', 'Explore the city on foot where possible'],
  },
  rishikesh: {
    name: 'Rishikesh',
    tagline: 'Find Your Inner Peace',
    image: top28,
    overview: 'Rishikesh is a spiritual riverside town on the Ganges, offering yoga, rafting, and peaceful Himalayan views.',
    idealDays: '3-4 days',
    bestTime: 'September to November and February to April for pleasant weather.',
    highlights: ['Yoga on the river', 'Whitewater rafting', 'Sunrise meditation', 'Lively cafes on the ghats'],
    attractions: ['Laxman Jhula', 'Ram Jhula', 'Beatles Ashram', 'Ganga Aarti at Triveni Ghat'],
    food: ['Health-conscious cafés', 'Ayurvedic juices', 'Local Dal and roti', 'Meditation retreat meals'],
    stay: ['Riverside yoga retreat', 'Hilltop guesthouse', 'Adventurer cabin near rafting sites'],
    tips: ['Try a sunrise yoga session', 'Book rafting in advance', 'Explore local cafés for healthy dining', 'Respect ashram silence rules'],
  },
};

export function getAboutExtra(slug) {
  switch (slug) {
    case 'paris':
      return 'Paris rewards slow wandering, with long café breaks, evening strolls, and a little romance around every corner. It feels especially magical at dusk, when the Seine and illuminated landmarks turn the city into something cinematic.';
    case 'maldives':
      return 'The Maldives feels effortlessly calm, with turquoise water, barefoot luxury, and time spent floating between reef and sky. It is ideal for travelers who want a private island escape with uninterrupted views and a slow, restorative pace.';
    case 'goa':
      return 'Goa shines when you balance beach time with heritage walks, sunset views, and late-night seafood under the stars. Its vibrant streets, spice markets, and relaxed beach culture make every day feel easygoing and full of variety.';
    case 'dubai':
      return 'Dubai feels polished and dramatic, where futuristic architecture meets desert evenings and indulgent dining. The city is perfect for travelers who want bold experiences, luxury, and a striking mix of old and new.';
    case 'bali':
      return 'Bali invites slow travel through temples, rice fields, and spa afternoons that feel deeply restorative. Its spiritual atmosphere and tropical scenery make it a favorite for both relaxation and quiet adventure.';
    case 'singapore':
      return 'Singapore is compact but full of personality, with polished neighborhoods, hawker food, and lush green escapes. It works beautifully for travelers who want a modern city break with comfort, flavor, and easy convenience.';
    case 'london':
      return 'London rewards curious travelers with layered history, classic pubs, and neighborhoods that feel wonderfully alive. Every corner offers a mix of culture, architecture, and stories waiting to be discovered.';
    case 'amritsar':
      return 'Amritsar is intimate and spiritual, with warm hospitality and a strong sense of cultural memory at every corner. The golden glow of the temple and the city’s soulful energy make it feel both peaceful and deeply moving.';
    case 'himachal-pradesh':
      return 'The state offers cool air, mountain roads, and peaceful stays that turn every pause into a scenic reset. Its hill towns and valleys are ideal for travelers looking for calm, fresh air, and beautiful views.';
    case 'darjeeling':
      return 'Darjeeling feels calm and cinematic, with misty views, tea estates, and slow mornings that invite reflection. The mountain air and tea garden landscapes give it a serene, timeless charm.';
    case 'manali':
      return 'Manali balances adventure and serenity, making it ideal for both snow-filled days and quiet Himalayan evenings. It suits travelers who want mountain thrills as well as cozy, scenic downtime.';
    case 'jaipur':
      return 'Jaipur stands out for its royal atmosphere, colorful streets, and immersive heritage that feels almost cinematic. Its forts, palaces, and bazaars make every walk feel rich with history and character.';
    case 'rajasthan':
      return 'Rajasthan is best explored through forts, desert camps, and the rich traditions that linger in every city. The landscape feels grand and timeless, with every stop offering a new story of royalty and culture.';
    case 'kerala':
      return 'Kerala brings together backwaters, spice-scented air, and gentle coastal charm in a very relaxed rhythm. It is especially appealing for travelers who want nature, wellness, and a slower pace all in one trip.';
    case 'lonavala':
      return 'Lonavala is especially magical in the rains, when mist, waterfalls, and green hills create a dreamy escape. Its cool climate and scenic viewpoints make it a favorite for short, refreshing getaways.';
    case 'canada':
      return 'Canada is ideal for travelers who want wide-open scenery, outdoor adventures, and peaceful lakeside downtime. Its mountains, parks, and fresh-air landscapes feel vast, calm, and deeply refreshing.';
    case 'vietnam':
      return 'Vietnam is energizing and flavorful, mixing bustling streets, quiet countryside, and unforgettable food. It is a wonderful destination for travelers who love movement, culture, and memorable local experiences.';
    case 'thailand':
      return 'Thailand combines beach bliss, temple visits, and street food in a way that feels effortless and joyful. It is perfect for those who want both relaxation and cultural discovery in one trip.';
    case 'nainital':
      return 'Nainital offers mellow lake views, colonial charm, and cool hill-station air for a relaxed getaway. Its calm lakeside setting makes it especially suited for slow evenings and scenic walks.';
    case 'japan':
      return 'Japan blends precision and beauty, offering serene temples, modern cities, and a deeply thoughtful travel experience. Its contrast of tradition and innovation gives every stop a unique character.';
    case 'italy':
      return 'Italy is rich with art, cuisine, and atmosphere, making even simple walks feel memorable and layered. It is a destination where history, food, and beauty come together effortlessly.';
    case 'switzerland':
      return 'Switzerland is graceful and alpine, with crystal-clear scenery, mountain rail routes, and postcard-perfect villages. The country is especially appealing for travelers who want clean landscapes and elegant mountain escapes.';
    case 'ooty':
      return 'Ooty is peaceful and green, with misty gardens, cool weather, and a calm pace that feels refreshing. Its rolling hills and tea estates make it ideal for a quiet nature-focused retreat.';
    case 'mussoorie':
      return 'Mussoorie feels charming and breezy, with viewpoints, colonial streets, and crisp mountain air. It is a lovely choice for travelers looking for romance, scenery, and gentle hill-station energy.';
    case 'kedarnath':
      return 'Kedarnath carries a powerful spiritual atmosphere, making the journey feel both humble and deeply meaningful. The dramatic Himalayan setting adds a sense of reverence and awe to every visit.';
    case 'haridwar':
      return 'Haridwar is calming and sacred, with riverfront evenings and devotional energy that stays with you. Its peaceful ghats and temple rituals make it especially meaningful for spiritual travelers.';
    case 'ujjain':
      return 'Ujjain offers a quieter spiritual experience, where ancient temples and timeless rituals shape the mood. The city feels serene and rooted in history, making it ideal for reflective travel.';
    case 'rishikesh':
      return 'Rishikesh is a place for renewal, where yoga, river views, and peaceful cafés create a restorative rhythm. It is especially appealing for travelers who want mindfulness, adventure, and nature in one place.';
    default:
      return 'This destination offers a blend of memorable experiences, local culture, and scenic comforts that make every trip feel special. It is a great choice for travelers who want a balanced mix of discovery and relaxation.';
  }
}

export default function DestinationDetail() {
  const { slug } = useParams();
  const destination = destinationDetails[slug];
  const account = useCurrentAccount();

  useEffect(() => {
    if (!account || !destination) return
    recordRecentlyViewedDestination(account.id, { slug, name: destination.name })
      .catch((error) => console.error('Could not save this recently viewed destination:', error.message))
  }, [account?.id, destination, slug])

  if (!destination) {
    return (
      <div className="min-h-screen create-trip-bg py-20 text-center text-slate-100">
        <div className="mx-auto max-w-xl rounded-[32px] border border-slate-700/80 bg-slate-900/90 p-12 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.9)]">
          <h1 className="text-3xl font-bold">Destination not found</h1>
          <p className="mt-4 text-sm text-slate-400">The destination you selected is unavailable. Please go back and choose another place to explore.</p>
          <Link to="/destinations" className="mt-8 inline-flex rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500">Back to Destinations</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen create-trip-bg py-10 text-slate-100">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-400">Destination details</p>
          </div>
          <Link to="/destinations" className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 shadow-sm transition hover:border-sky-500 hover:bg-slate-800">
            ← Back to destinations
          </Link>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-slate-700 bg-slate-900/90 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.9)]">
          <div className="relative h-[440px] sm:h-[520px]">
            <img src={destination.image} alt={destination.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 max-w-2xl">
              <h2 className="text-4xl font-bold text-white sm:text-5xl">{destination.name}</h2>
              <p className="mt-3 max-w-2xl text-lg text-slate-200">{destination.tagline}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_0.75fr]">
          <div className="space-y-8">
            <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
              <h2 className="text-2xl font-semibold text-white">About this destination</h2>
              <p className="mt-4 text-lg leading-8 text-slate-300">{destination.overview} {getAboutExtra(slug)}</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-700 bg-slate-800/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Ideal visit</p>
                  <p className="mt-3 text-xl font-semibold text-white">{destination.idealDays}</p>
                </div>
                <div className="rounded-3xl border border-slate-700 bg-slate-800/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Best time</p>
                  <p className="mt-3 text-xl font-semibold text-white">{destination.bestTime}</p>
                </div>
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
                <h3 className="text-2xl font-semibold text-white">Top experiences</h3>
                <ul className="mt-6 space-y-3 text-slate-300">
                  {destination.highlights.map((item) => (
                    <li key={item} className="flex gap-3 rounded-3xl border border-slate-700 bg-slate-800/70 p-4">
                      <span className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
                <h3 className="text-2xl font-semibold text-white">Must-see attractions</h3>
                <ol className="mt-6 space-y-3 text-slate-300">
                  {destination.attractions.map((place) => (
                    <li key={place} className="rounded-3xl border border-slate-700 bg-slate-800/70 p-4">{place}</li>
                  ))}
                </ol>
              </section>
            </div>

            <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
              <h3 className="text-2xl font-semibold text-white">Travel tips</h3>
              <ul className="mt-6 space-y-3 text-slate-300">
                {destination.tips.map((tip) => (
                  <li key={tip} className="rounded-3xl border border-slate-700 bg-slate-800/70 p-4">{tip}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
              <h3 className="text-2xl font-semibold text-white">Local flavors</h3>
              <ul className="mt-6 space-y-3 text-slate-300">
                {destination.food.map((dish) => (
                  <li key={dish} className="rounded-3xl border border-slate-700 bg-slate-800/70 p-4">{dish}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-[32px] border border-slate-700 bg-slate-900/85 p-8 shadow-[0_20px_70px_-25px_rgba(2,8,23,0.85)]">
              <h3 className="text-2xl font-semibold text-white">Recommended stays</h3>
              <ul className="mt-6 space-y-3 text-slate-300">
                {destination.stay.map((stay) => (
                  <li key={stay} className="rounded-3xl border border-slate-700 bg-slate-800/70 p-4">{stay}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
