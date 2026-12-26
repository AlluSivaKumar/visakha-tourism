// Client-side Verified Fallback Itineraries (matches backend ItineraryService.java)
// Ensures instant 0ms rendering even when the cloud backend is waking from sleep.

const TWO_DAY_STOPS = [
  {
    dayNumber: 1,
    title: "Day 1: Central Coastal Promenade & Naval Heritage Circuit",
    geographicZone: "South to North along Beach Road (4 km continuous strip)",
    routeDescription: "Start south at Ramakrishna Beach and progress northward toward Kailasagiri Hill without any backtracking.",
    stops: [
      {
        sequence: 1,
        placeName: "Ramakrishna Beach (RK Beach)",
        slug: "ramakrishna-beach",
        timeSlot: "6:30 AM - 8:30 AM",
        duration: "2 hrs",
        highlight: "Morning sunrise over the Bay of Bengal, seaside tea, beach promenade walk",
        geographicOrderNote: "Start at the southern anchor of the coastal promenade when weather is delightfully cool.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7143000,83.3236000"
      },
      {
        sequence: 2,
        placeName: "Matsyadarshini Aquarium",
        slug: "matsyadarshini-aquarium",
        timeSlot: "9:00 AM - 10:15 AM",
        duration: "1.25 hrs",
        highlight: "Marine biodiversity of Bay of Bengal and freshwater river ecosystems",
        geographicOrderNote: "Located 200m north of RK Beach. An easy 3-minute walk along the promenade pavement.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7153000,83.3256000"
      },
      {
        sequence: 3,
        placeName: "Victory at Sea War Memorial",
        slug: "victory-at-sea-memorial",
        timeSlot: "10:30 AM - 11:15 AM",
        duration: "45 mins",
        highlight: "Honors the 1971 sinking of PNS Ghazi submarine; military naval relics",
        geographicOrderNote: "Right across the road heading north; zero transit delay.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7158000,83.3275000"
      },
      {
        sequence: 4,
        placeName: "INS Kursura Submarine & TU-142 Aircraft Museum",
        slug: "ins-kursura-submarine-museum",
        timeSlot: "2:00 PM - 4:30 PM",
        duration: "2.5 hrs",
        highlight: "Walk inside an actual Cold War Soviet submarine and naval flight cockpit",
        geographicOrderNote: "Directly adjacent to each other on the beach sands. Museums reopen at 2:00 PM.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7172000,83.3315000"
      },
      {
        sequence: 5,
        placeName: "Kailasagiri Hilltop Park (Ropeway)",
        slug: "kailasagiri",
        timeSlot: "5:00 PM - 7:30 PM",
        duration: "2.5 hrs",
        highlight: "Take the cable car ropeway for 360-degree sunset vistas of the ocean and port city",
        geographicOrderNote: "Located 3 km north of the submarine museum; end your day with sunset lights.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7490000,83.3423000"
      }
    ],
    transitAdvice: {
      recommendedMode: "Walking + Auto-rickshaw (or hired two-wheeler)",
      routeDirections: "Beach Road is linear. Walk between museums, take an auto from Submarine Museum to Kailasagiri foothills (INR 80-120).",
      estimatedTransitCost: "INR 150 - 250 for the entire day",
      proTip: "Visit Kailasagiri ropeway by 4:45 PM to avoid weekend cable car queues and catch the golden hour."
    },
    foodRecommendations: "Lunch: Authentic spicy Andhra fish curry and Royyala vepudu at Sea Inn (Raju Gari Dhaba) or Beach Road cafés. Evening: Piping hot murri mixture and sweet roasted corn on RK Beach sands."
  },
  {
    dayNumber: 2,
    title: "Day 2: Bheemili Marine Drive & Buddhist Coastal Heritage",
    geographicZone: "Northeast Coastal Highway (Vizag to Bheemunipatnam: 25 km)",
    routeDescription: "Travel along the famous marine highway, stopping at cliffs, Blue Flag surf beach, 2000-year-old Buddhist stupas, and colonial Dutch town.",
    stops: [
      {
        sequence: 1,
        placeName: "Tenneti Park",
        slug: "tenneti-park",
        timeSlot: "7:00 AM - 8:30 AM",
        duration: "1.5 hrs",
        highlight: "Cliff-side sea park overlooking rocky beaches and coastal waves",
        geographicOrderNote: "First stop leaving the city northward along Bheemili Beach Road.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7592000,83.3533000"
      },
      {
        sequence: 2,
        placeName: "Rushikonda Beach",
        slug: "rushikonda-beach",
        timeSlot: "9:00 AM - 12:00 PM",
        duration: "3 hrs",
        highlight: "International Blue Flag certified sands; jet skiing, speed boating, sea swimming",
        geographicOrderNote: "Continues 3 km north along the coastline. Safe swimming zones with lifeguards.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7825000,83.3852000"
      },
      {
        sequence: 3,
        placeName: "Thotlakonda Buddhist Complex",
        slug: "thotlakonda-buddhism",
        timeSlot: "2:00 PM - 3:30 PM",
        duration: "1.5 hrs",
        highlight: "2,000-year-old hilltop Buddhist monastic stupas and rainwater cisterns",
        geographicOrderNote: "Perched atop a coastal hillock just 4 km north of Rushikonda overlooking the ocean.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.8286000,83.4147000"
      },
      {
        sequence: 4,
        placeName: "Erra Matti Dibbalu (Red Sand Dunes)",
        slug: "erra-matti-dibbalu",
        timeSlot: "3:45 PM - 5:00 PM",
        duration: "1.25 hrs",
        highlight: "Rare geological heritage marvel of dramatic crimson coastal canyons",
        geographicOrderNote: "Situated 3 km north of Thotlakonda before Bheemili town.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.8481000,83.4286000"
      },
      {
        sequence: 5,
        placeName: "Bheemili Beach & Dutch Heritage Town",
        slug: "bheemili-beach",
        timeSlot: "5:15 PM - 7:00 PM",
        duration: "1.75 hrs",
        highlight: "Second oldest municipality in India; 17th-century Dutch cemetery, 1868 lighthouse, calm sunset",
        geographicOrderNote: "Northern terminus of the coastal drive where Gosthani River meets the Bay of Bengal.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.8895000,83.4548000"
      }
    ],
    transitAdvice: {
      recommendedMode: "Rented Two-Wheeler (Activa/Bike) or Private Cab",
      routeDirections: "Drive along the Vizag-Bheemili Beach Road. Smooth four-lane highway with breathtaking ocean views on the right.",
      estimatedTransitCost: "INR 400 - 500 for scooter rental/petrol, or INR 1,200 - 1,800 for dedicated taxi",
      proTip: "Start early to avoid noon heat at the Buddhist ruins, as hilltop shade is minimal."
    },
    foodRecommendations: "Lunch: Fresh coastal seafood and crab fry at beach shacks in Rushikonda or Haritha Rushikonda Resort. Evening: Tea and hot mirchi bajji at Bheemili beach."
  }
];

const THREE_DAY_EXTRA = {
  dayNumber: 3,
  title: "Day 3: Simhachalam Temple & Borra Karst Caves Excursion",
  geographicZone: "Northwest Inland towards Eastern Ghats (Simhachalam 16 km, Borra Caves 88 km)",
  routeDescription: "Head northwest to the sacred Simhachalam hill range early morning, then ascend the Ananthagiri Ghats to Borra Caves.",
  stops: [
    {
      sequence: 1,
      placeName: "Sri Varaha Lakshmi Narasimha Temple (Simhachalam)",
      slug: "simhachalam-temple",
      timeSlot: "6:30 AM - 9:30 AM",
      duration: "3 hrs",
      highlight: "11th-century medieval Kalinga architecture, ornate stone pillars, sandalwood darshan",
      geographicOrderNote: "Located 16 km northwest of city center. Visit early to avoid pilgrim queues and heat.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7663000,83.2505000"
    },
    {
      sequence: 2,
      placeName: "Kambalakonda Wildlife Sanctuary",
      slug: "kambalakonda-wildlife",
      timeSlot: "10:30 AM - 12:00 PM",
      duration: "1.5 hrs",
      highlight: "Dry evergreen forest reserve, hanging canopy bridge, barking deer and leopards",
      geographicOrderNote: "Situated on NH16 on the route connecting Simhachalam to the ghat highway.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7889000,83.3389000"
    },
    {
      sequence: 3,
      placeName: "Tyda Jungle Bells & Ananthagiri Viewpoint",
      slug: "tyda-jungle-bells",
      timeSlot: "1:30 PM - 2:30 PM",
      duration: "1 hr",
      highlight: "Lush pine mountain passes, coffee plantation aroma, forest lodge stopover",
      geographicOrderNote: "Midway point on the Vizag-Araku ghat road at 60 km mark; ideal lunch break.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2197000,83.0531000"
    },
    {
      sequence: 4,
      placeName: "Borra Caves (Ananthagiri)",
      slug: "borra-caves",
      timeSlot: "3:00 PM - 5:30 PM",
      duration: "2.5 hrs",
      highlight: "Million-year-old stalactite and stalagmite limestone cave formations, Gosthani river source",
      geographicOrderNote: "Deepest caves in India, located at 705m elevation; illuminated with artistic lights.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2809000,83.0396000"
    }
  ],
  transitAdvice: {
    recommendedMode: "Private Day Cab (Sedan / Innova) or Vistadome Train + Local Taxi",
    routeDirections: "Take NH16 to Simhachalam, then follow Araku Road through Srungavarapukota (S.Kota) up the Ananthagiri ghats.",
    estimatedTransitCost: "INR 2,500 - 3,200 for a round-trip day cab from Vizag to Borra Caves",
    proTip: "Ghat road has 22 sharp hairpin curves. If prone to motion sickness, take medication before ascending."
  },
  foodRecommendations: "Lunch: Try herbal meals at Tyda Jungle Bells or fresh local bamboo chicken prepared on coal outside Borra Caves. Taste pure Araku filter coffee at the mountain viewpoints."
};

const FOUR_DAY_EXTRA = [
  {
    dayNumber: 3,
    title: "Day 3: Ascend to Araku Valley via Borra Caves & Katiki Falls",
    geographicZone: "Eastern Ghats Highway (Vizag → S.Kota → Ananthagiri → Araku: 114 km)",
    routeDescription: "Journey from sea level to 1,000 meters altitude. Explore million-year-old caves and a thrilling forest waterfall jeep trek before checking into your Araku valley stay.",
    stops: [
      {
        sequence: 1,
        placeName: "Vistadome Train Journey into Eastern Ghats",
        slug: "borra-caves",
        timeSlot: "6:45 AM - 10:00 AM",
        duration: "3.25 hrs",
        highlight: "Panoramic glass roof train through 58 mountain tunnels and deep gorge bridges",
        geographicOrderNote: "Board Train #18551 from Visakhapatnam Railway Station to Borra Caves or Araku.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2809000,83.0396000"
      },
      {
        sequence: 2,
        placeName: "Borra Caves",
        slug: "borra-caves",
        timeSlot: "10:30 AM - 12:30 PM",
        duration: "2 hrs",
        highlight: "Illuminated stalactites, stalagmites, natural subterranean Shiva lingam",
        geographicOrderNote: "Located 4 km from Borra railway station. Tour before the afternoon tourist rush.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2809000,83.0396000"
      },
      {
        sequence: 3,
        placeName: "Katiki Waterfalls (Jeep Safari & Trek)",
        slug: "katiki-waterfalls",
        timeSlot: "1:30 PM - 4:00 PM",
        duration: "2.5 hrs",
        highlight: "50-foot cascading mountain falls, natural swimming pool, off-road forest track",
        geographicOrderNote: "Jeep stands are located near Borra Caves gate; 20-minute off-road trail.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2917000,83.0117000"
      },
      {
        sequence: 4,
        placeName: "Ananthagiri Coffee Plantations & Viewpoint",
        slug: "ananthagiri-hills",
        timeSlot: "4:30 PM - 5:45 PM",
        duration: "1.25 hrs",
        highlight: "Misty valley viewpoints, spice gardens, organic coffee shrubs under shade trees",
        geographicOrderNote: "On the ascent to Araku town at 1,168 meters altitude.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.2435000,83.0076000"
      }
    ],
    transitAdvice: {
      recommendedMode: "Vistadome Train to Borra + Local 4x4 Jeep for Katiki + Private Cab to Araku",
      routeDirections: "The Vistadome train provides world-class views. For Katiki falls, only local 4x4 commercial jeeps are permitted due to boulder terrain.",
      estimatedTransitCost: "Train ticket: INR 650 (Vistadome) / Jeep safari: INR 250-300 per head",
      proTip: "Carry extra clothes for Katiki Waterfalls if you plan to wade in the cold natural pools."
    },
    foodRecommendations: "Lunch: Authentic spicy chicken or vegetable bamboo dishes cooked over wood charcoal at Katiki. Evening: Fresh hot organic Araku Arabica coffee."
  },
  {
    dayNumber: 4,
    title: "Day 4: Araku Tribal Heritage & Chaparai Cascades → Return to Vizag",
    geographicZone: "Araku Valley Basin & Descent to Visakhapatnam (115 km)",
    routeDescription: "Explore indigenous culture, exotic botanical gardens, natural water cascades, then descend the scenic ghats back to Vizag.",
    stops: [
      {
        sequence: 1,
        placeName: "Padmapuram Botanical Gardens",
        slug: "padmapuram-gardens",
        timeSlot: "8:30 AM - 10:00 AM",
        duration: "1.5 hrs",
        highlight: "Historic World War II gardens, suspended tree huts, nursery flowers, toy train",
        geographicOrderNote: "Located in Araku town center. Stroll through early morning mountain dew.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.3361000,82.8711000"
      },
      {
        sequence: 2,
        placeName: "Araku Valley Tribal Museum",
        slug: "araku-tribal-museum",
        timeSlot: "10:15 AM - 12:00 PM",
        duration: "1.75 hrs",
        highlight: "Indigenous Eastern Ghats lifestyle, Dhimsa dance, archery range, organic coffee outlet",
        geographicOrderNote: "Directly adjacent to the main highway in Araku.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.3333000,82.8833000"
      },
      {
        sequence: 3,
        placeName: "Chaparai Water Cascades (Dumbriguda)",
        slug: "chaparai-waterfalls",
        timeSlot: "12:30 PM - 2:30 PM",
        duration: "2 hrs",
        highlight: "Gentle mountain stream flowing over smooth, sloping granite rock beds",
        geographicOrderNote: "Located 15 km northwest of Araku town in Dumbriguda mandal.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.3150000,82.7690000"
      },
      {
        sequence: 4,
        placeName: "Tatipudi Reservoir Scenic View (En Route Vizag)",
        slug: "tatipudi-reservoir",
        timeSlot: "5:00 PM - 6:00 PM",
        duration: "1 hr",
        highlight: "Emerald mountain reservoir built across Gosthani river, speed boating, sunset",
        geographicOrderNote: "Located at the foothills on the descent towards Vizag near Gantyada.",
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=18.1722000,83.1889000"
      }
    ],
    transitAdvice: {
      recommendedMode: "Private Cab or Self-Drive Car descending via S.Kota Ghat Road",
      routeDirections: "Begin your descent from Araku by 3:00 PM to negotiate the ghat section during daylight hours before sunset fog rolls in.",
      estimatedTransitCost: "Estimated cab cost: INR 3,500 - 4,500 for full Araku 2-day hire",
      proTip: "Stock up on authentic certified Araku organic coffee and pure forest honey directly at the Tribal Co-operative store."
    },
    foodRecommendations: "Lunch: Traditional Andhra meals at Haritha Valley restaurant or bamboo biryani near Chaparai cascades. Evening: Snacks at Tatipudi dam viewpoint."
  }
];

const FIVE_DAY_EXTRA = {
  dayNumber: 5,
  title: "Day 5: Kondakarla Ava Lotus Sanctuary, Bojjannakonda & Dolphin's Nose",
  geographicZone: "South Visakhapatnam District (Gajuwaka → Anakapalle → Kondakarla Ava: 45 km)",
  routeDescription: "Journey south along the coastal corridor: dawn boat ride among lotus beds at Kondakarla Ava, 4th-century Buddhist monasteries, and panoramic port views from Dolphin's Nose Lighthouse.",
  stops: [
    {
      sequence: 1,
      placeName: "Kondakarla Ava Freshwater Lake & Bird Sanctuary",
      slug: "kondakarla-ava",
      timeSlot: "6:30 AM - 9:30 AM",
      duration: "3 hrs",
      highlight: "Andhra's 2nd largest freshwater lake; country raft boat ride gliding through blooming pink lotuses and migratory birds",
      geographicOrderNote: "Located 45 km south of Vizag. Early dawn is magical with mist and pink lotus blooms.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.5925000,82.9972000"
    },
    {
      sequence: 2,
      placeName: "Bojjannakonda & Lingalakonda Buddhist Rock-Cut Caves",
      slug: "bojjannakonda-caves",
      timeSlot: "10:15 AM - 12:30 PM",
      duration: "2.25 hrs",
      highlight: "4th-9th century CE monolithic stupas and meditation caves carved into living hills",
      geographicOrderNote: "Situated 18 km north of Kondakarla Ava near Anakapalle along the return route.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7139000,83.0161000"
    },
    {
      sequence: 3,
      placeName: "Sri Kanaka Mahalakshmi Temple & Old Town Heritage",
      slug: "kanaka-mahalakshmi-temple",
      timeSlot: "2:30 PM - 3:45 PM",
      duration: "1.25 hrs",
      highlight: "Beloved open-air protector deity of Visakhapatnam in the historic Burujupeta quarter",
      geographicOrderNote: "On the inner approach into old Vizag port town.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7011000,83.2981000"
    },
    {
      sequence: 4,
      placeName: "Dolphin's Nose & Blackmores Hill Lighthouse",
      slug: "dolphins-nose",
      timeSlot: "4:15 PM - 6:00 PM",
      duration: "1.75 hrs",
      highlight: "358-meter ocean cliff headland, functioning 64-km optical maritime lighthouse, harbor breakwater views",
      geographicOrderNote: "Southern headland guarding Vizag harbor entrance. Lighthouse is open 3:00 PM - 5:00 PM.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.6749000,83.2941000"
    },
    {
      sequence: 5,
      placeName: "Yarada Beach Sunset",
      slug: "yarada-beach",
      timeSlot: "6:15 PM - 7:30 PM",
      duration: "1.25 hrs",
      highlight: "Secluded golden sands tucked behind Yarada hills, crashing surf, peaceful dusk",
      geographicOrderNote: "Directly below Dolphin's Nose on the southern seaward slope.",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.6548000,83.2704000"
    }
  ],
  transitAdvice: {
    recommendedMode: "Private Cab or Self-Drive Car via NH16 South & Scindia Port Road",
    routeDirections: "Take NH16 towards Anakapalle/Atchutapuram for the morning lake and caves. In the afternoon, return via Scindia / Yarada Ghat Road.",
    estimatedTransitCost: "Estimated cab cost: INR 2,200 - 2,800 for full day southern circuit",
    proTip: "Lighthouse entry closes strictly at 5:00 PM; reach Dolphin's Nose summit by 4:15 PM."
  },
  foodRecommendations: "Breakfast: Hot idlis and ghee dosas near Atchutapuram / Anakapalle. Lunch: Authentic Andhra thali in Gajuwaka. Dinner: Beachside dinner in Vizag celebrating your 5-day tour."
};

export const FALLBACK_ITINERARIES = [
  {
    days: 2,
    id: "2-days-coastal-heritage",
    title: "2-Day Coastal & Heritage Weekend",
    tagline: "The essential seaside highlights, maritime naval marvels, and Bheemili scenic marine drive.",
    overview: "Perfect for weekend travelers. Covers the continuous Beach Road promenade on Day 1 without transit backtracking, and the breathtaking Vizag-Bheemili coastal drive on Day 2.",
    targetAudience: "Couples, solo travelers, and weekend trippers from Hyderabad, Odisha, and Bengaluru.",
    budget: {
      budgetTier: { label: "Budget / Backpacker", totalPerPerson: 2800, stayCost: 1200, transportCost: 500, foodCost: 800, ticketsAndActivities: 300, stayDescription: "Budget hotel / AC dormitory near RTC Complex or Beach Road", transportDescription: "City RTC buses and shared autos" },
      midRangeTier: { label: "Mid-Range (Most Popular)", totalPerPerson: 6500, stayCost: 3200, transportCost: 1500, foodCost: 1400, ticketsAndActivities: 400, stayDescription: "3-Star sea-view hotel on Beach Road or Waltair Uplands", transportDescription: "Rented scooter/two-wheeler or auto-rickshaw hire" },
      luxuryTier: { label: "Luxury / Comfort", totalPerPerson: 15000, stayCost: 8500, transportCost: 3500, foodCost: 2400, ticketsAndActivities: 600, stayDescription: "4/5-Star beachfront resort (Novotel / Radisson Blu)", transportDescription: "Dedicated chauffeur-driven AC sedan" }
    },
    transitSummary: {
      primaryTransportRecommendation: "Rented Scooter/Motorcycle (INR 400-500/day) or Ola/Uber outstation cab",
      travelTips: [
        "Beach Road is very flat and easy to navigate; two-wheelers provide complete freedom.",
        "Bheemili Marine Drive has continuous ocean views and multiple designated viewpoints.",
        "Swimming is prohibited at RK Beach due to undertows; always swim at Blue Flag Rushikonda."
      ]
    },
    dayPlans: TWO_DAY_STOPS
  },
  {
    days: 3,
    id: "3-days-coast-temples-caves",
    title: "3-Day Coast, Sacred Hills & Karst Caves",
    tagline: "The classic Visakhapatnam tour adding ancient hilltop shrines and million-year-old subterranean caves.",
    overview: "Combines the full coastal experience of Vizag city with the spiritual majesty of Simhachalam Temple and a day excursion into the Eastern Ghats to explore Borra Caves.",
    targetAudience: "Families, cultural explorers, and first-time visitors seeking the complete city and nature blend.",
    budget: {
      budgetTier: { label: "Budget / Backpacker", totalPerPerson: 4200, stayCost: 1800, transportCost: 900, foodCost: 1100, ticketsAndActivities: 400, stayDescription: "Budget hotel / homestay near Dwaraka Nagar (RTC complex)", transportDescription: "Local RTC buses (Route 28A, 6A) + passenger train to Borra" },
      midRangeTier: { label: "Mid-Range (Most Popular)", totalPerPerson: 9800, stayCost: 4800, transportCost: 2400, foodCost: 2000, ticketsAndActivities: 600, stayDescription: "3-Star hotel in Siripuram / Beach Road", transportDescription: "Self-drive car or day taxi hire for Borra Caves day" },
      luxuryTier: { label: "Luxury / Comfort", totalPerPerson: 22500, stayCost: 12500, transportCost: 5500, foodCost: 3600, ticketsAndActivities: 900, stayDescription: "Luxury sea-facing resort in Vizag", transportDescription: "Private AC Innova with experienced ghat driver" }
    },
    transitSummary: {
      primaryTransportRecommendation: "Combination of City Rental for Days 1-2 + Hired Cab for Day 3",
      travelTips: [
        "Dress code for Simhachalam Temple: Traditional attire (dhoti/kurta for men, saree/salwar for women).",
        "Borra Caves closes ticket counters by 4:30 PM; ensure you arrive by 3:00 PM.",
        "Book the scenic Vistadome train (Vizag to Borra Caves) well in advance as seats fill rapidly."
      ]
    },
    dayPlans: [...TWO_DAY_STOPS, THREE_DAY_EXTRA]
  },
  {
    days: 4,
    id: "4-days-coast-araku-valley",
    title: "4-Day Coast & Araku Valley Highland Expedition",
    tagline: "Experience golden beaches followed by an overnight mountain escape in the Eastern Ghats.",
    overview: "The quintessential Andhra travel experience. Spend 2 days on the coastline and 2 days immersed in the cool mountain climate of Araku Valley, staying overnight in highland coffee country.",
    targetAudience: "Families, nature enthusiasts, photographers, and vacationers seeking both mountain and coastal serenity.",
    budget: {
      budgetTier: { label: "Budget / Backpacker", totalPerPerson: 6200, stayCost: 2600, transportCost: 1400, foodCost: 1600, ticketsAndActivities: 600, stayDescription: "Budget hotel in Vizag + tribal valley homestay in Araku", transportDescription: "Vistadome / passenger train to Araku + shared jeeps" },
      midRangeTier: { label: "Mid-Range (Most Popular)", totalPerPerson: 14500, stayCost: 6800, transportCost: 3800, foodCost: 2800, ticketsAndActivities: 1100, stayDescription: "Haritha Valley Resort (AP Tourism) or eco-cottage in Araku", transportDescription: "Hired AC Sedan for 4 days or self-drive vehicle" },
      luxuryTier: { label: "Luxury / Comfort", totalPerPerson: 32000, stayCost: 17000, transportCost: 8500, foodCost: 4800, ticketsAndActivities: 1700, stayDescription: "Luxury coastal resort + luxury valley villa/cottage in Araku", transportDescription: "Dedicated private SUV (Innova Crysta) throughout the 4 days" }
    },
    transitSummary: {
      primaryTransportRecommendation: "Private Taxi / Self-Drive SUV + Vistadome Train One-Way",
      travelTips: [
        "Take the morning Vistadome train up to Araku and hire a car to return down the ghats for the best of both worlds.",
        "Araku temperatures drop to 12°C - 16°C in evenings; carry light woolens or jackets.",
        "Pre-book Haritha Valley Resort or private homestays in Araku at least 2 weeks in advance."
      ]
    },
    dayPlans: [...TWO_DAY_STOPS, ...FOUR_DAY_EXTRA]
  },
  {
    days: 5,
    id: "5-days-grand-expedition",
    title: "5-Day Grand Vizag, Araku & Southern Heritage Expedition",
    tagline: "The definitive tour covering beaches, naval museums, sacred shrines, Araku Valley, and freshwater lotus wetlands.",
    overview: "No stone left unturned. Experience the vibrant city coast, Bheemili heritage, high-altitude Eastern Ghats, and the south coastal wetlands of Kondakarla Ava and Bojjannakonda rock-cut monasteries.",
    targetAudience: "Long-vacation travelers, families, corporate retreats, and avid travel explorers.",
    budget: {
      budgetTier: { label: "Budget / Backpacker", totalPerPerson: 8500, stayCost: 3600, transportCost: 1900, foodCost: 2100, ticketsAndActivities: 900, stayDescription: "Budget hotels / homestays in Vizag, Araku, and Anakapalle", transportDescription: "RTC express buses, shared autos, and local jeeps" },
      midRangeTier: { label: "Mid-Range (Most Popular)", totalPerPerson: 19500, stayCost: 9000, transportCost: 5200, foodCost: 3800, ticketsAndActivities: 1500, stayDescription: "Comfortable 3-star sea-view and valley-view stays", transportDescription: "Dedicated rental vehicle with driver for 5 days" },
      luxuryTier: { label: "Luxury / Comfort", totalPerPerson: 44000, stayCost: 23000, transportCost: 12000, foodCost: 6500, ticketsAndActivities: 2500, stayDescription: "Premium 5-star beachfront suites & luxury valley resorts", transportDescription: "Private luxury SUV (Innova Crysta) throughout with dedicated chauffeur" }
    },
    transitSummary: {
      primaryTransportRecommendation: "Dedicated Cab / Self-Drive Vehicle for Maximum Comfort across 5 Days",
      travelTips: [
        "Alternative for Day 5: Travelers seeking chilly weather can replace the southern lake circuit with Lambasingi and Kothapalli Waterfalls.",
        "Kondakarla Ava country boat rides use traditional tied palm trunks; sit in the middle and wear life jackets.",
        "Always check lighthouse operational timings before making the drive up Dolphin's Nose."
      ]
    },
    dayPlans: [...TWO_DAY_STOPS, ...FOUR_DAY_EXTRA, FIVE_DAY_EXTRA]
  }
];
