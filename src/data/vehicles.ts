// PREVIEW INVENTORY: 3 real cars from the client's current Facebook Marketplace
// listings, then 16 made-up sample vehicles (2 per body type). The real inventory
// will come from the admin page (and the CSV upload) in a later step.

export const BODY_TYPES = [
  'Sedan',
  'Coupe',
  'Truck',
  'SUV',
  'Van/Minivan',
  'Hatchback',
  'Convertible',
  'Wagon',
] as const;

export type BodyType = (typeof BODY_TYPES)[number];

export interface Vehicle {
  slug: string;
  stock: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  body: BodyType;
  price: number;
  mileage: number;
  extColor: string;
  extHex: string;
  intColor: string;
  engine: string;
  transmission: string;
  drivetrain: string;
  fuel: string;
  mpgCity: number;
  mpgHwy: number;
  doors: number;
  seats: number;
  features: string[];
  description: string;
  status: 'Available' | 'Sold';
  photoCount: number;
  colorGroup: string;
  transmissionType: 'Automatic' | 'Manual';
  /** Real photo URLs. Sample cars have none and use drawn placeholder photos. */
  photos?: string[];
  /** True for the client's real listings. */
  real?: boolean;
}

type Seed = Omit<Vehicle, 'slug' | 'stock' | 'vin' | 'status' | 'photoCount' | 'colorGroup' | 'transmissionType'>;

// Simple color names for the color filter, in the same order as the seeds.
const COLOR_GROUPS = ['Gray', 'Silver', 'Red', 'White', 'Gray', 'Black', 'Blue', 'White', 'Blue', 'Gray', 'Red', 'Gray', 'Blue', 'Red', 'Green', 'White'];
// Sample SOLD cars. Sold cars stay on the site, marked SOLD, until the client removes them.
const SOLD_STOCK = new Set(['RA004', 'RA010']);

const seeds: Seed[] = [
  {
    year: 2019, make: 'Honda', model: 'Accord', trim: 'EX 1.5T', body: 'Sedan',
    price: 21995, mileage: 48210, extColor: 'Modern Steel Metallic', extHex: '#5b6066',
    intColor: 'Black Cloth', engine: '1.5L Turbo I4', transmission: 'CVT Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 30, mpgHwy: 38, doors: 4, seats: 5,
    features: ['Apple CarPlay / Android Auto', 'Power Moonroof', 'Heated Front Seats', 'Adaptive Cruise Control', 'Lane Keep Assist', 'Backup Camera', 'Remote Start', 'Alloy Wheels'],
    description: 'Clean, well-kept Accord with a smooth turbo engine and great fuel economy. Inspected and detailed.',
  },
  {
    year: 2018, make: 'Toyota', model: 'Camry', trim: 'SE', body: 'Sedan',
    price: 19495, mileage: 61540, extColor: 'Celestial Silver', extHex: '#b9bcc0',
    intColor: 'Ash Fabric', engine: '2.5L I4', transmission: '8-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 28, mpgHwy: 39, doors: 4, seats: 5,
    features: ['Toyota Safety Sense', 'Backup Camera', 'Bluetooth', 'Sport-Tuned Suspension', 'Push-Button Start', 'Alloy Wheels'],
    description: 'Reliable Camry SE with sporty styling and Toyota Safety Sense. A great daily driver.',
  },
  {
    year: 2017, make: 'Ford', model: 'Mustang', trim: 'GT Premium', body: 'Coupe',
    price: 28995, mileage: 39870, extColor: 'Race Red', extHex: '#b3191f',
    intColor: 'Ebony Leather', engine: '5.0L V8', transmission: '6-Speed Manual',
    drivetrain: 'RWD', fuel: 'Gasoline', mpgCity: 15, mpgHwy: 25, doors: 2, seats: 4,
    features: ['Heated & Cooled Leather Seats', 'Shaker Audio', 'Navigation', 'Backup Camera', 'Track Apps', 'Performance Exhaust', 'HID Headlamps'],
    description: '435 hp V8 with a 6-speed manual. Clean history and loaded with Premium features.',
  },
  {
    year: 2016, make: 'Chevrolet', model: 'Camaro', trim: '1LT', body: 'Coupe',
    price: 18995, mileage: 52300, extColor: 'Summit White', extHex: '#f1f1ee',
    intColor: 'Jet Black Cloth', engine: '2.0L Turbo I4', transmission: '8-Speed Automatic',
    drivetrain: 'RWD', fuel: 'Gasoline', mpgCity: 22, mpgHwy: 31, doors: 2, seats: 4,
    features: ['Apple CarPlay', 'MyLink Touchscreen', 'Backup Camera', 'Remote Start', 'Dual Exhaust', '18" Alloy Wheels'],
    description: 'Sharp Camaro with the efficient turbo four. Fun to drive and easy on gas.',
  },
  {
    year: 2018, make: 'Ford', model: 'F-150', trim: 'XLT SuperCrew 4x4', body: 'Truck',
    price: 32495, mileage: 68420, extColor: 'Magnetic Gray', extHex: '#4b4e52',
    intColor: 'Earth Gray Cloth', engine: '3.5L EcoBoost V6', transmission: '10-Speed Automatic',
    drivetrain: '4WD', fuel: 'Gasoline', mpgCity: 18, mpgHwy: 23, doors: 4, seats: 6,
    features: ['Trailer Tow Package', 'SYNC 3', 'Backup Camera', 'Power Sliding Rear Window', 'Spray-In Bedliner', 'Remote Start', 'Running Boards'],
    description: 'Crew cab 4x4 with the EcoBoost V6 and factory tow package. Ready to work.',
  },
  {
    year: 2017, make: 'Chevrolet', model: 'Silverado 1500', trim: 'LT Double Cab 4WD', body: 'Truck',
    price: 27995, mileage: 74980, extColor: 'Black', extHex: '#151515',
    intColor: 'Jet Black Cloth', engine: '5.3L V8', transmission: '6-Speed Automatic',
    drivetrain: '4WD', fuel: 'Gasoline', mpgCity: 16, mpgHwy: 22, doors: 4, seats: 6,
    features: ['Z71 Off-Road Package', 'Trailering Package', 'Backup Camera', 'MyLink with CarPlay', 'Bedliner', 'Tonneau Cover'],
    description: 'Z71 Silverado with the 5.3 V8. Solid truck with a tonneau cover and bedliner.',
  },
  {
    year: 2019, make: 'Toyota', model: 'RAV4', trim: 'XLE AWD', body: 'SUV',
    price: 26495, mileage: 41230, extColor: 'Blueprint', extHex: '#1f3a5f',
    intColor: 'Black SofTex', engine: '2.5L I4', transmission: '8-Speed Automatic',
    drivetrain: 'AWD', fuel: 'Gasoline', mpgCity: 26, mpgHwy: 33, doors: 4, seats: 5,
    features: ['Toyota Safety Sense 2.0', 'Power Moonroof', 'Blind Spot Monitor', 'Apple CarPlay', 'Power Liftgate', 'Dual-Zone Climate'],
    description: 'Popular all-wheel-drive RAV4 with a moonroof and the latest safety features.',
  },
  {
    year: 2018, make: 'Jeep', model: 'Grand Cherokee', trim: 'Laredo 4x4', body: 'SUV',
    price: 23995, mileage: 63150, extColor: 'Bright White', extHex: '#f4f4f2',
    intColor: 'Black Cloth', engine: '3.6L V6', transmission: '8-Speed Automatic',
    drivetrain: '4WD', fuel: 'Gasoline', mpgCity: 18, mpgHwy: 25, doors: 4, seats: 5,
    features: ['Quadra-Trac I 4x4', 'Uconnect 8.4"', 'Backup Camera', 'Remote Start', 'Heated Seats', 'Trailer Hitch'],
    description: 'Capable 4x4 Grand Cherokee, great for Wisconsin winters.',
  },
  {
    year: 2018, make: 'Honda', model: 'Odyssey', trim: 'EX', body: 'Van/Minivan',
    price: 24995, mileage: 57880, extColor: 'Obsidian Blue Pearl', extHex: '#1d2433',
    intColor: 'Gray Cloth', engine: '3.5L V6', transmission: '9-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 19, mpgHwy: 28, doors: 4, seats: 8,
    features: ['Power Sliding Doors', 'Honda Sensing', 'Apple CarPlay', 'Tri-Zone Climate', 'Heated Seats', 'Magic Slide 2nd Row'],
    description: 'Eight-passenger family hauler with power sliding doors and Honda Sensing.',
  },
  {
    year: 2017, make: 'Chrysler', model: 'Pacifica', trim: 'Touring L', body: 'Van/Minivan',
    price: 19995, mileage: 70410, extColor: 'Granite Crystal', extHex: '#3c3f44',
    intColor: 'Black Leather', engine: '3.6L V6', transmission: '9-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 18, mpgHwy: 28, doors: 4, seats: 7,
    features: ['Stow \'n Go Seating', 'Leather Seats', 'Power Liftgate', 'Blind Spot Monitoring', 'Uconnect 8.4"', 'Backup Camera'],
    description: 'Comfortable Pacifica with leather and Stow \'n Go seats.',
  },
  {
    year: 2019, make: 'Volkswagen', model: 'Golf', trim: 'TSI SE', body: 'Hatchback',
    price: 17495, mileage: 35620, extColor: 'Tornado Red', extHex: '#c0231f',
    intColor: 'Titan Black Leatherette', engine: '1.4L Turbo I4', transmission: '8-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 29, mpgHwy: 37, doors: 4, seats: 5,
    features: ['Panoramic Sunroof', 'Heated Seats', 'App-Connect', 'Blind Spot Monitor', 'Keyless Access', 'Backup Camera'],
    description: 'Low-mile Golf with a panoramic sunroof. Practical, efficient and fun.',
  },
  {
    year: 2018, make: 'Mazda', model: 'Mazda3', trim: 'Touring Hatchback', body: 'Hatchback',
    price: 15995, mileage: 49870, extColor: 'Machine Gray', extHex: '#6f7174',
    intColor: 'Black Leatherette', engine: '2.5L I4', transmission: '6-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 26, mpgHwy: 35, doors: 4, seats: 5,
    features: ['Blind Spot Monitoring', 'Heated Seats', 'Mazda Connect', 'Backup Camera', 'Push-Button Start', 'LED Headlights'],
    description: 'Stylish Mazda3 hatch with sharp handling and great mileage.',
  },
  {
    year: 2016, make: 'Ford', model: 'Mustang', trim: 'EcoBoost Premium Convertible', body: 'Convertible',
    price: 19995, mileage: 46200, extColor: 'Deep Impact Blue', extHex: '#22356b',
    intColor: 'Ceramic Leather', engine: '2.3L EcoBoost I4', transmission: '6-Speed Automatic',
    drivetrain: 'RWD', fuel: 'Gasoline', mpgCity: 20, mpgHwy: 28, doors: 2, seats: 4,
    features: ['Power Soft Top', 'Heated & Cooled Seats', 'SYNC 3', 'Backup Camera', 'Shaker Audio', 'Pony Package'],
    description: 'Top-down fun with a power soft top and Premium interior.',
  },
  {
    year: 2017, make: 'Mazda', model: 'MX-5 Miata', trim: 'Club', body: 'Convertible',
    price: 21495, mileage: 22140, extColor: 'Soul Red Metallic', extHex: '#9e1b22',
    intColor: 'Black Cloth', engine: '2.0L I4', transmission: '6-Speed Manual',
    drivetrain: 'RWD', fuel: 'Gasoline', mpgCity: 27, mpgHwy: 34, doors: 2, seats: 2,
    features: ['Bose Audio', 'Limited-Slip Differential', 'Mazda Connect', 'Sport Suspension', 'LED Headlights', 'Manual Soft Top'],
    description: 'Very low miles. The classic roadster with a 6-speed manual.',
  },
  {
    year: 2017, make: 'Subaru', model: 'Outback', trim: '2.5i Premium', body: 'Wagon',
    price: 18495, mileage: 66350, extColor: 'Wilderness Green', extHex: '#344a3a',
    intColor: 'Slate Black Cloth', engine: '2.5L Boxer H4', transmission: 'CVT Automatic',
    drivetrain: 'AWD', fuel: 'Gasoline', mpgCity: 25, mpgHwy: 32, doors: 4, seats: 5,
    features: ['Symmetrical AWD', 'EyeSight Driver Assist', 'Heated Seats', 'Roof Rails', 'Power Liftgate', 'Backup Camera'],
    description: 'All-wheel-drive Outback with EyeSight. Room for gear and great in snow.',
  },
  {
    year: 2016, make: 'Volvo', model: 'V60', trim: 'T5 Premier', body: 'Wagon',
    price: 14995, mileage: 71200, extColor: 'Ice White', extHex: '#ecedeb',
    intColor: 'Off-Black Leather', engine: '2.0L Turbo I4', transmission: '8-Speed Automatic',
    drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 25, mpgHwy: 37, doors: 4, seats: 5,
    features: ['Leather Seats', 'Power Moonroof', 'City Safety', 'Heated Seats', 'Sensus Connect', 'Rear Parking Sensors'],
    description: 'Comfortable, safe Volvo wagon with leather and a moonroof.',
  },
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// The client's real cars, copied from his Facebook Marketplace listings (Dec 2026).
// Not in the listings, so still needed from him: VINs, engine (Kicks, Corolla), MPG.
// Drivetrain is FWD, the only drivetrain these three models come with.
const realPhotos = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/images/inventory/${slug}/${String(i + 1).padStart(2, '0')}.jpg`);
const real = (v: Omit<Vehicle, 'status' | 'photoCount' | 'transmissionType' | 'real' | 'photos'>, count: number): Vehicle => ({
  ...v, status: 'Available', photoCount: count, transmissionType: 'Automatic', real: true, photos: realPhotos(v.slug, count),
});
const realCars: Vehicle[] = [
  real({
    slug: '2022-nissan-kicks-sr-0228', stock: '0228', vin: '', year: 2022, make: 'Nissan', model: 'Kicks', trim: 'SR', body: 'SUV',
    price: 16995, mileage: 13497, extColor: 'White', extHex: '#f1f1f1', colorGroup: 'White', intColor: 'Black', engine: '',
    transmission: 'Automatic', drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 0, mpgHwy: 0, doors: 4, seats: 5,
    features: ['Bose Personal Plus audio, 8 speakers', 'Heated front seats & heated steering wheel', 'Around-view camera, back-up camera, rear parking sensors', 'Blind spot warning, automatic emergency braking, rear automatic braking', 'Apple CarPlay / Android Auto, NissanConnect services', '17" black alloy wheels, rear roof spoiler'],
    description: 'Only 13,497 miles. Clean title, no accidents, 1 owner. Clean inside and out, non-smoking. Loaded SR with Premium and Technology packages. Carfax available at the dealership.',
  }, 20),
  real({
    slug: '2023-honda-civic-touring-0227', stock: '0227', vin: '', year: 2023, make: 'Honda', model: 'Civic', trim: 'Touring', body: 'Sedan',
    price: 15895, mileage: 146705, extColor: 'Grey', extHex: '#4b5059', colorGroup: 'Gray', intColor: 'Black', engine: '1.5L Turbo',
    transmission: 'Automatic', drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 0, mpgHwy: 0, doors: 4, seats: 5,
    features: ['1.5L turbo engine, automatic', 'Leather seats, heated front seats, power driver & passenger seats', 'Sunroof, navigation, premium sound', 'Apple CarPlay / Android Auto, Bluetooth', 'Adaptive cruise control, lane departure & lane keeping assist', 'Blind spot monitor, rear parking aid, back-up camera', 'Keyless start, climate control'],
    description: '146,705 miles. Clean title, no accidents, 2 owners. Fully loaded Touring trim, clean inside and out. Carfax available at the dealership. Priced under $16K; most 2023 Civics nearby are asking over $21K.',
  }, 20),
  real({
    slug: '2022-toyota-corolla-le-0226', stock: '0226', vin: '', year: 2022, make: 'Toyota', model: 'Corolla', trim: 'LE', body: 'Sedan',
    price: 16995, mileage: 56693, extColor: 'Blue', extHex: '#7486a0', colorGroup: 'Blue', intColor: 'Charcoal', engine: '',
    transmission: 'Automatic', drivetrain: 'FWD', fuel: 'Gasoline', mpgCity: 0, mpgHwy: 0, doors: 4, seats: 5,
    features: ['Automatic transmission, great on gas', 'LED headlights with auto high beams', 'Power heated mirrors', '60/40 split-folding rear seats', 'Toyota Safety Connect'],
    description: '56K miles. Clean title, no accidents, 1 owner. Clean inside and out with NEW tires, brakes, and rotors: ready to drive, nothing to spend on maintenance right away. Carfax available at the dealership. Unlike many Corollas listed nearby, this one has a clean title with no accident history.',
  }, 19),
];

const samples: Vehicle[] = seeds.map((s, i) => {
  const n = String(i + 1).padStart(3, '0');
  const stock = `RA${n}`;
  return {
    ...s,
    stock,
    vin: `SAMPLEVIN00000${n}`, // 17 characters, clearly not a real VIN
    slug: slugify(`${s.year}-${s.make}-${s.model}-${s.trim}-ra${n}`),
    status: SOLD_STOCK.has(stock) ? 'Sold' : 'Available',
    photoCount: 20,
    colorGroup: COLOR_GROUPS[i] ?? 'Other',
    transmissionType: /manual/i.test(s.transmission) ? 'Manual' : 'Automatic',
  };
});

export const vehicles: Vehicle[] = [...realCars, ...samples];

export const isSold = (v: Vehicle) => v.status === 'Sold';
/** "30 city / 38 hwy", or '' when MPG isn't known yet. */
export const mpgText = (v: Vehicle, sep = ' city / ', end = ' hwy') => (v.mpgCity && v.mpgHwy ? `${v.mpgCity}${sep}${v.mpgHwy}${end}` : '');
export const vehicleTitle = (v: Vehicle) => `${v.year} ${v.make} ${v.model}`;
export const money = (n: number) => '$' + n.toLocaleString('en-US');
export const miles = (n: number) => n.toLocaleString('en-US') + ' mi';
