// PREVIEW INVENTORY: the client's 3 real cars, from his current Facebook Marketplace
// listings. The real inventory will come from the admin page (and the CSV upload)
// in a later step.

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
  photos: string[];
}

// The client's real cars, copied from his Facebook Marketplace listings (Dec 2026).
// Not in the listings, so still needed from him: VINs, engine (Kicks, Corolla), MPG.
// Drivetrain is FWD, the only drivetrain these three models come with.
const realPhotos = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/images/inventory/${slug}/${String(i + 1).padStart(2, '0')}.jpg`);
const real = (v: Omit<Vehicle, 'status' | 'photoCount' | 'transmissionType' | 'photos'>, count: number): Vehicle => ({
  ...v, status: 'Available', photoCount: count, transmissionType: 'Automatic', photos: realPhotos(v.slug, count),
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

export const vehicles: Vehicle[] = realCars;
/** Body styles that have at least one car, in the usual order. */
export const bodyTypesInStock = () => BODY_TYPES.filter((t) => vehicles.some((v) => v.body === t));

export const isSold = (v: Vehicle) => v.status === 'Sold';
/** "30 city / 38 hwy", or '' when MPG isn't known yet. */
export const mpgText = (v: Vehicle, sep = ' city / ', end = ' hwy') => (v.mpgCity && v.mpgHwy ? `${v.mpgCity}${sep}${v.mpgHwy}${end}` : '');
export const vehicleTitle = (v: Vehicle) => `${v.year} ${v.make} ${v.model}`;
export const money = (n: number) => '$' + n.toLocaleString('en-US');
export const miles = (n: number) => n.toLocaleString('en-US') + ' mi';
