// Business details for the whole site.
// PLACEHOLDER values are marked below. Replace them once the client answers
// the intake questions, then set `placeholder: false` on each one.

export const site = {
  name: 'Royal Auto Body',
  salesName: 'Royal Auto Sales', // PLACEHOLDER: confirm the car lot's name (question 1)
  tagline: 'Collision repair and quality pre-owned vehicles under one roof.',
  address: {
    line1: '1234 S. Example St.', // PLACEHOLDER (question 2)
    city: 'Milwaukee',
    state: 'WI',
    zip: '53207', // PLACEHOLDER
  },
  // Map pin from the client's Google Maps listing.
  geo: { lat: 42.9931955, lng: -87.9122301 },
  mapsUrl:
    'https://www.google.com/maps/place/Royal+Auto+Body/@42.9934973,-87.9149634,17z/data=!4m6!3m5!1s0x88051767a647b021:0x4365e482cf7c10b3!8m2!3d42.9931955!4d-87.9122301',
  bodyShop: {
    phone: '(414) 555-0101', // PLACEHOLDER (question 2)
    email: 'bodyshop@example.com', // PLACEHOLDER (question 3)
    hours: [
      ['Mon – Fri', '8:00 AM – 5:30 PM'],
      ['Saturday', '9:00 AM – 1:00 PM'],
      ['Sunday', 'Closed'],
    ], // PLACEHOLDER
  },
  sales: {
    phone: '(414) 555-0102', // PLACEHOLDER (question 2)
    email: 'sales@example.com', // PLACEHOLDER (question 3)
    hours: [
      ['Mon – Fri', '9:00 AM – 6:00 PM'],
      ['Saturday', '9:00 AM – 3:00 PM'],
      ['Sunday', 'Closed'],
    ], // PLACEHOLDER
  },
};

export const telHref = (phone: string) => 'tel:' + phone.replace(/[^0-9+]/g, '');
export const fullAddress = () =>
  `${site.address.line1}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
