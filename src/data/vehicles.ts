export interface VehicleFAQ {
  question: string;
  answer: string;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: string;
  bodyType: string; // SUV, Sedan, Hatchback, Coupe, Convertible, Wagon
  image: string;
  images?: string[]; // Additional images for gallery
  pricePerDay: number;
  minimumPrice?: number;
  seats: number;
  transmission: string;
  fuelType: string;
  description: string;
  features: string[];
  year: number;
  color: string;
  isAvailable: boolean; // Available or On Rent
  // Additional fields for detailed listing
  adNumber?: string;
  location?: string;
  firstRegistration?: string; // Format: "MM/YYYY"
  mileage?: number; // in KM
  hp?: number;
  engine?: string;
  isImport?: boolean;
  hasEngineDamage?: boolean;
  hasGearboxDamage?: boolean;
  isAccidentFree?: boolean;
  isRoadworthy?: boolean;
  motUntil?: string;
  advertisedDate?: string;
  plannedSale?: string;
  faq?: VehicleFAQ[];
}

export const vehicles: Vehicle[] = [
  {
    id: "1",
    name: "BMW M8 Competition",
    brand: "BMW",
    category: "Luxury Sport",
    bodyType: "Coupe",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop"
    ],
    pricePerDay: 299,
    minimumPrice: 299,
    seats: 4,
    transmission: "Automatic",
    fuelType: "Petrol",
    description: "Experience ultimate luxury and performance with the BMW M8 Competition. This flagship sports coupe combines breathtaking power with sophisticated elegance.",
    features: [
      "4.4L Twin-Turbo V8 Engine",
      "617 HP Power Output",
      "0-60 mph in 3.0 seconds",
      "Premium Merino Leather Interior",
      "Advanced Driver Assistance",
      "Carbon Fiber Trim",
      "Adaptive M Suspension",
      "Harman Kardon Sound System"
    ],
    year: 2024,
    color: "Blue",
    isAvailable: true,
    adNumber: "171959",
    location: "6060",
    firstRegistration: "04/2017",
    mileage: 160000,
    hp: 617,
    engine: "4.4L Twin-Turbo V8",
    isImport: false,
    hasEngineDamage: false,
    hasGearboxDamage: false,
    isAccidentFree: true,
    isRoadworthy: true,
    motUntil: "April 2025",
    advertisedDate: "12/15/22 10:12 am",
    plannedSale: "As soon as possible",
    faq: [
      {
        question: "Does the air conditioning in your vehicle work properly?",
        answer: "Air conditioning works perfectly"
      },
      {
        question: "How many keys does your vehicle have?",
        answer: "2"
      }
    ]
  },
  {
    id: "2",
    name: "Mercedes-Benz S-Class",
    brand: "Mercedes-Benz",
    category: "Executive",
    bodyType: "Sedan",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop",
    pricePerDay: 249,
    seats: 5,
    transmission: "Auto",
    fuelType: "Hybrid",
    description: "The pinnacle of luxury sedans, offering unmatched comfort and cutting-edge technology for the discerning executive.",
    features: [
      "MBUX Hyperscreen",
      "Air Balance Package",
      "Burmester 4D Sound",
      "Executive Rear Seats",
      "Ambient Lighting with 64 Colors",
      "Level 3 Autonomous Driving",
      "Massage Seats",
      "Augmented Reality Navigation"
    ],
    year: 2024,
    color: "Black",
    isAvailable: true
  },
  {
    id: "3",
    name: "Range Rover Sport",
    brand: "Range Rover",
    category: "Luxury SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
    pricePerDay: 279,
    seats: 7,
    transmission: "Auto",
    fuelType: "Diesel",
    description: "Conquer any terrain in absolute luxury. The Range Rover Sport delivers exceptional off-road capability without compromising on refinement.",
    features: [
      "Terrain Response 2",
      "Air Suspension",
      "Wade Sensing",
      "Meridian Sound System",
      "Panoramic Roof",
      "Adaptive Cruise Control",
      "Premium Cabin Air Purification",
      "Configurable Ambient Lighting"
    ],
    year: 2024,
    color: "Black",
    isAvailable: false
  },
  {
    id: "4",
    name: "Porsche 911 Turbo S",
    brand: "Porsche",
    category: "Sports Car",
    bodyType: "Coupe",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop",
    pricePerDay: 399,
    seats: 4,
    transmission: "PDK",
    fuelType: "Petrol",
    description: "The iconic 911 Turbo S delivers breathtaking performance with everyday usability. Pure driving excellence.",
    features: [
      "3.8L Twin-Turbo Flat-6",
      "640 HP Power",
      "0-60 mph in 2.6 seconds",
      "Rear-Axle Steering",
      "Sport Chrono Package",
      "PASM Sport Suspension",
      "Ceramic Brakes",
      "Burmester High-End Surround"
    ],
    year: 2024,
    color: "Silver",
    isAvailable: true
  },
  {
    id: "5",
    name: "Audi e-tron GT",
    brand: "Audi",
    category: "Electric Sport",
    bodyType: "Sedan",
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
    pricePerDay: 329,
    seats: 4,
    transmission: "Auto",
    fuelType: "Electric",
    description: "The future of performance is electric. Experience sustainable luxury with the stunning Audi e-tron GT.",
    features: [
      "590 HP Dual Motor",
      "238 Mile Range",
      "0-60 mph in 3.9 seconds",
      "800V Fast Charging",
      "Adaptive Air Suspension",
      "Virtual Cockpit Plus",
      "Bang & Olufsen 3D Sound",
      "Matrix LED Headlights"
    ],
    year: 2024,
    color: "Gray",
    isAvailable: true
  },
  {
    id: "6",
    name: "Tesla Model S Plaid",
    brand: "Tesla",
    category: "Electric Sedan",
    bodyType: "Sedan",
    image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop",
    pricePerDay: 349,
    seats: 5,
    transmission: "Auto",
    fuelType: "Electric",
    description: "The quickest production car ever made. Ludicrous performance meets cutting-edge technology.",
    features: [
      "1,020 HP Tri-Motor",
      "396 Mile Range",
      "0-60 mph in 1.99 seconds",
      "200 mph Top Speed",
      "17-inch Cinematic Display",
      "Gaming Computer Performance",
      "Full Self-Driving Capability",
      "Premium Audio System"
    ],
    year: 2024,
    color: "White",
    isAvailable: false
  },
  {
    id: "7",
    name: "Toyota Camry Hybrid",
    brand: "Toyota",
    category: "Executive",
    bodyType: "Sedan",
    image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
    pricePerDay: 89,
    seats: 5,
    transmission: "Auto",
    fuelType: "Hybrid",
    description: "The perfect blend of efficiency and comfort. The Toyota Camry Hybrid offers exceptional fuel economy without compromising on features.",
    features: [
      "2.5L Hybrid Engine",
      "52 MPG Combined",
      "Toyota Safety Sense",
      "Wireless Charging",
      "JBL Premium Audio",
      "Leather Seats",
      "Dual Zone Climate",
      "Apple CarPlay & Android Auto"
    ],
    year: 2024,
    color: "Red",
    isAvailable: true
  },
  {
    id: "8",
    name: "Honda CR-V",
    brand: "Honda",
    category: "Family SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1568844293986-8c5a0c6bbc0c?w=800&auto=format&fit=crop",
    pricePerDay: 99,
    seats: 5,
    transmission: "Auto",
    fuelType: "Petrol",
    description: "The ideal family SUV with spacious interior and advanced safety features. Perfect for road trips and daily commutes.",
    features: [
      "1.5L Turbo Engine",
      "Honda Sensing Suite",
      "Spacious Cargo Area",
      "Wireless Apple CarPlay",
      "Panoramic Moonroof",
      "Heated Front Seats",
      "Remote Start",
      "Blind Spot Information"
    ],
    year: 2024,
    color: "White",
    isAvailable: true
  },
  {
    id: "9",
    name: "Volkswagen Golf GTI",
    brand: "Volkswagen",
    category: "Hot Hatch",
    bodyType: "Hatchback",
    image: "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&auto=format&fit=crop",
    pricePerDay: 129,
    seats: 5,
    transmission: "Auto",
    fuelType: "Petrol",
    description: "The legendary hot hatch that started it all. Practicality meets performance in the iconic Golf GTI.",
    features: [
      "2.0L TSI Turbo",
      "241 HP",
      "7-Speed DSG",
      "Digital Cockpit Pro",
      "Adaptive Chassis Control",
      "Harman Kardon Audio",
      "LED Matrix Headlights",
      "Sport Seats"
    ],
    year: 2024,
    color: "Red",
    isAvailable: true
  },
  {
    id: "10",
    name: "Ford Mustang GT",
    brand: "Ford",
    category: "Sports Car",
    bodyType: "Coupe",
    image: "https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=800&auto=format&fit=crop",
    pricePerDay: 199,
    seats: 4,
    transmission: "Manual",
    fuelType: "Petrol",
    description: "American muscle at its finest. The Ford Mustang GT delivers raw power and iconic styling.",
    features: [
      "5.0L V8 Engine",
      "450 HP",
      "6-Speed Manual",
      "Launch Control",
      "Track Apps",
      "MagneRide Suspension",
      "B&O Premium Audio",
      "Recaro Seats"
    ],
    year: 2024,
    color: "Yellow",
    isAvailable: false
  },
  {
    id: "11",
    name: "Hyundai Tucson",
    brand: "Hyundai",
    category: "Family SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1633695269498-a7b3c0dd0db2?w=800&auto=format&fit=crop",
    pricePerDay: 79,
    seats: 5,
    transmission: "Auto",
    fuelType: "Hybrid",
    description: "Bold design meets practical versatility. The Hyundai Tucson offers exceptional value with premium features.",
    features: [
      "1.6L Turbo Hybrid",
      "226 HP Combined",
      "SmartSense Safety",
      "10.25\" Touchscreen",
      "Wireless Charging",
      "Heated & Ventilated Seats",
      "Panoramic Sunroof",
      "Remote Smart Parking"
    ],
    year: 2024,
    color: "Green",
    isAvailable: true
  },
  {
    id: "12",
    name: "BMW X5",
    brand: "BMW",
    category: "Luxury SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=800&auto=format&fit=crop",
    pricePerDay: 229,
    seats: 7,
    transmission: "Auto",
    fuelType: "Diesel",
    description: "The ultimate driving machine in SUV form. Luxury, performance, and versatility combined.",
    features: [
      "3.0L Turbo Diesel",
      "335 HP",
      "xDrive AWD",
      "Air Suspension",
      "Panoramic Sky Lounge",
      "Harman Kardon Surround",
      "Gesture Control",
      "Parking Assistant Plus"
    ],
    year: 2024,
    color: "Blue",
    isAvailable: true
  },
  {
    id: "13",
    name: "Mercedes-Benz C-Class",
    brand: "Mercedes-Benz",
    category: "Executive",
    bodyType: "Sedan",
    image: "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800&auto=format&fit=crop",
    pricePerDay: 179,
    seats: 5,
    transmission: "Auto",
    fuelType: "Petrol",
    description: "Baby S-Class luxury in a compact package. The C-Class delivers premium comfort and cutting-edge technology.",
    features: [
      "2.0L Turbo",
      "255 HP",
      "9G-TRONIC",
      "MBUX System",
      "64-Color Ambient Light",
      "Burmester Sound",
      "Digital Instrument Cluster",
      "Active Parking Assist"
    ],
    year: 2024,
    color: "Silver",
    isAvailable: true
  },
  {
    id: "14",
    name: "Porsche Cayenne",
    brand: "Porsche",
    category: "Luxury SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
    pricePerDay: 319,
    seats: 5,
    transmission: "Auto",
    fuelType: "Petrol",
    description: "The sports car of SUVs. Porsche Cayenne combines thrilling performance with everyday practicality.",
    features: [
      "3.0L V6 Turbo",
      "335 HP",
      "8-Speed Tiptronic",
      "PASM Suspension",
      "Sport Chrono",
      "BOSE Surround Sound",
      "Panoramic Roof",
      "Air Suspension"
    ],
    year: 2024,
    color: "White",
    isAvailable: false
  },
  {
    id: "15",
    name: "Audi A4 Avant",
    brand: "Audi",
    category: "Executive",
    bodyType: "Wagon",
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&auto=format&fit=crop",
    pricePerDay: 149,
    seats: 5,
    transmission: "Auto",
    fuelType: "Diesel",
    description: "Practical luxury meets German engineering. The A4 Avant offers space without sacrificing style.",
    features: [
      "2.0L TDI",
      "201 HP",
      "quattro AWD",
      "Virtual Cockpit",
      "MMI Navigation Plus",
      "Bang & Olufsen Audio",
      "Adaptive Cruise",
      "Matrix LED Lights"
    ],
    year: 2024,
    color: "Gray",
    isAvailable: true
  },
  {
    id: "16",
    name: "Mazda MX-5 Miata",
    brand: "Mazda",
    category: "Sports Car",
    bodyType: "Convertible",
    image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&auto=format&fit=crop",
    pricePerDay: 139,
    seats: 2,
    transmission: "Manual",
    fuelType: "Petrol",
    description: "Pure driving joy in its most elemental form. The MX-5 is the world's best-selling roadster.",
    features: [
      "2.0L SkyActiv-G",
      "181 HP",
      "6-Speed Manual",
      "Retractable Fastback",
      "Bose Audio",
      "Bilstein Dampers",
      "Limited Slip Diff",
      "Recaro Seats"
    ],
    year: 2024,
    color: "Red",
    isAvailable: true
  },
  {
    id: "17",
    name: "Lexus RX 500h",
    brand: "Lexus",
    category: "Luxury SUV",
    bodyType: "SUV",
    image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800&auto=format&fit=crop",
    pricePerDay: 259,
    seats: 5,
    transmission: "Auto",
    fuelType: "Hybrid",
    description: "Japanese luxury and reliability. The RX 500h delivers exceptional comfort with hybrid efficiency.",
    features: [
      "2.4L Turbo Hybrid",
      "366 HP",
      "Direct4 AWD",
      "14\" Touchscreen",
      "Mark Levinson Audio",
      "Panoramic Roof",
      "Semi-Aniline Leather",
      "Lexus Safety System+"
    ],
    year: 2024,
    color: "White",
    isAvailable: true
  },
  {
    id: "18",
    name: "Nissan Z",
    brand: "Nissan",
    category: "Sports Car",
    bodyType: "Coupe",
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop",
    pricePerDay: 169,
    seats: 2,
    transmission: "Manual",
    fuelType: "Petrol",
    description: "Heritage meets modernity. The Nissan Z continues the legendary sports car lineage with modern performance.",
    features: [
      "3.0L Twin-Turbo V6",
      "400 HP",
      "6-Speed Manual",
      "Launch Control",
      "Bose Audio",
      "Digital Cluster",
      "Limited Slip Diff",
      "Rev Matching"
    ],
    year: 2024,
    color: "Yellow",
    isAvailable: true
  },
  {
    id: "19",
    name: "Suzuki Swift Sport",
    brand: "Suzuki",
    category: "Hot Hatch",
    bodyType: "Hatchback",
    image: "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&auto=format&fit=crop",
    pricePerDay: 69,
    seats: 5,
    transmission: "Manual",
    fuelType: "Petrol",
    description: "Lightweight fun at an affordable price. The Swift Sport proves that big thrills can come in small packages.",
    features: [
      "1.4L Turbo BoosterJet",
      "140 HP",
      "6-Speed Manual",
      "Sport Suspension",
      "LED Headlights",
      "Sport Seats",
      "Rear Spoiler",
      "17\" Alloys"
    ],
    year: 2024,
    color: "Yellow",
    isAvailable: true
  },
  {
    id: "20",
    name: "BMW 3 Series Touring",
    brand: "BMW",
    category: "Executive",
    bodyType: "Wagon",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop",
    pricePerDay: 159,
    seats: 5,
    transmission: "Auto",
    fuelType: "Diesel",
    description: "The ultimate wagon for those who refuse to compromise. Performance and practicality in perfect balance.",
    features: [
      "2.0L TwinPower Turbo",
      "190 HP",
      "xDrive AWD",
      "Live Cockpit Plus",
      "Parking Assistant",
      "Sport Seats",
      "Ambient Lighting",
      "Electric Tailgate"
    ],
    year: 2024,
    color: "Gray",
    isAvailable: true
  }
];
