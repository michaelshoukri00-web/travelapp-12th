export const sampleDestinations = [
  {
    id: "cairo",
    name: "Cairo",
    country: "Egypt",
    category: "city",
    latitude: 30.0444,
    longitude: 31.2357,
    currency: "EGP",
    basePrice: 740,
    description: "Pyramids, museums, Nile views, markets, and historic neighborhoods.",
    imageUrl: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a",
    emergencyNumber: "122",
    attractions: ["Giza Plateau", "Egyptian Museum", "Khan el-Khalili"],
    hotels: ["Nile Vista Hotel", "Downtown Heritage Inn"]
  },
  {
    id: "istanbul",
    name: "Istanbul",
    country: "Turkey",
    category: "culture",
    latitude: 41.0082,
    longitude: 28.9784,
    currency: "TRY",
    basePrice: 920,
    description: "Historic mosques, Bosphorus ferries, bazaars, and rich food culture.",
    imageUrl: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200",
    emergencyNumber: "112",
    attractions: ["Hagia Sophia", "Blue Mosque", "Grand Bazaar"],
    hotels: ["Bosphorus Point Hotel", "Sultanahmet Suites"]
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    category: "luxury",
    latitude: 25.2048,
    longitude: 55.2708,
    currency: "AED",
    basePrice: 1130,
    description: "Modern skyline, beaches, shopping, desert tours, and family attractions.",
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
    emergencyNumber: "999",
    attractions: ["Burj Khalifa", "Dubai Mall", "Jumeirah Beach"],
    hotels: ["Marina Cloud Hotel", "Creek Business Stay"]
  },
  {
    id: "paris",
    name: "Paris",
    country: "France",
    category: "romance",
    latitude: 48.8566,
    longitude: 2.3522,
    currency: "EUR",
    basePrice: 1290,
    description: "Museums, cafes, river walks, gardens, and classic architecture.",
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34",
    emergencyNumber: "112",
    attractions: ["Eiffel Tower", "Louvre Museum", "Montmartre"],
    hotels: ["Left Bank Boutique", "Seine Garden Hotel"]
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    category: "technology",
    latitude: 35.6762,
    longitude: 139.6503,
    currency: "JPY",
    basePrice: 1510,
    description: "Neighborhood exploring, temples, food halls, tech districts, and day trips.",
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
    emergencyNumber: "110",
    attractions: ["Shibuya Crossing", "Senso-ji", "Tokyo Skytree"],
    hotels: ["Shinjuku Capsule Plus", "Ueno Park Stay"]
  }
];

export const samplePackages = [
  {
    id: "pkg-cairo-3",
    destinationId: "cairo",
    title: "Cairo Heritage Weekend",
    type: "flight_hotel",
    nights: 3,
    price: 620,
    currency: "USD",
    hotel: "Nile Vista Hotel",
    flightCode: "MC1201",
    startDate: "2026-06-03"
  },
  {
    id: "pkg-istanbul-5",
    destinationId: "istanbul",
    title: "Istanbul Culture Route",
    type: "flight_hotel",
    nights: 5,
    price: 880,
    currency: "USD",
    hotel: "Sultanahmet Suites",
    flightCode: "MC1304",
    startDate: "2026-06-12"
  },
  {
    id: "pkg-dubai-4",
    destinationId: "dubai",
    title: "Dubai City and Desert",
    type: "hotel",
    nights: 4,
    price: 980,
    currency: "USD",
    hotel: "Marina Cloud Hotel",
    flightCode: "MC2220",
    startDate: "2026-06-20"
  },
  {
    id: "pkg-paris-6",
    destinationId: "paris",
    title: "Paris Museum Pass",
    type: "flight_hotel",
    nights: 6,
    price: 1420,
    currency: "USD",
    hotel: "Seine Garden Hotel",
    flightCode: "MC3325",
    startDate: "2026-07-02"
  }
];

export const sampleExchangeRates = {
  base: "USD",
  updatedAt: "2026-05-19T00:00:00.000Z",
  rates: {
    USD: 1,
    EGP: 47.5,
    EUR: 0.92,
    AED: 3.67,
    TRY: 32.4,
    JPY: 156.2,
    GBP: 0.79
  }
};

export const sampleReviews = [
  {
    id: "review-1",
    destinationId: "cairo",
    rating: 5,
    body: "The museum and Nile dinner cruise were the highlight of the trip.",
    authorName: "Demo Traveler",
    createdAt: "2026-05-01T10:00:00.000Z"
  },
  {
    id: "review-2",
    destinationId: "istanbul",
    rating: 4,
    body: "Great food and ferries. Book busy attractions early.",
    authorName: "Mona",
    createdAt: "2026-05-03T14:00:00.000Z"
  }
];

export const emergencyNumbers = [
  { country: "Egypt", police: "122", ambulance: "123", fire: "180" },
  { country: "Turkey", police: "112", ambulance: "112", fire: "112" },
  { country: "United Arab Emirates", police: "999", ambulance: "998", fire: "997" },
  { country: "France", police: "112", ambulance: "112", fire: "112" },
  { country: "Japan", police: "110", ambulance: "119", fire: "119" }
];

export const featureList = [
  { id: "auth", number: 1, titleKey: "features.auth", route: "Profile", icon: "account-key" },
  { id: "search", number: 2, titleKey: "features.search", route: "DestinationSearch", icon: "map-search" },
  { id: "map", number: 3, titleKey: "features.map", route: "InteractiveMap", icon: "map-marker-multiple" },
  { id: "gps", number: 4, titleKey: "features.gps", route: "GpsNavigation", icon: "navigation-variant" },
  { id: "album", number: 5, titleKey: "features.album", route: "PhotoAlbum", icon: "image-album" },
  { id: "offlineMaps", number: 6, titleKey: "features.offlineMaps", route: "OfflineMaps", icon: "map-clock" },
  { id: "booking", number: 7, titleKey: "features.booking", route: "Booking", icon: "briefcase-check" },
  { id: "itinerary", number: 8, titleKey: "features.itinerary", route: "Itinerary", icon: "calendar-edit" },
  { id: "weather", number: 9, titleKey: "features.weather", route: "Weather", icon: "weather-partly-cloudy" },
  { id: "currency", number: 10, titleKey: "features.currency", route: "Currency", icon: "currency-usd" },
  { id: "scanner", number: 11, titleKey: "features.scanner", route: "BoardingScanner", icon: "qrcode-scan" },
  { id: "sos", number: 12, titleKey: "features.sos", route: "EmergencySos", icon: "phone-alert" },
  { id: "journal", number: 13, titleKey: "features.journal", route: "Journal", icon: "notebook-edit" },
  { id: "reminders", number: 14, titleKey: "features.reminders", route: "Reminders", icon: "bell-ring" },
  { id: "documents", number: 15, titleKey: "features.documents", route: "DocumentVault", icon: "file-lock" },
  { id: "reviews", number: 16, titleKey: "features.reviews", route: "Reviews", icon: "comment-multiple" },
  { id: "ar", number: 17, titleKey: "features.ar", route: "ArFinder", icon: "augmented-reality" },
  { id: "battery", number: 18, titleKey: "features.battery", route: "Profile", icon: "battery-heart" },
  { id: "share", number: 19, titleKey: "features.share", route: "ShareItinerary", icon: "share-variant" },
  { id: "language", number: 20, titleKey: "features.language", route: "Profile", icon: "translate" }
];
