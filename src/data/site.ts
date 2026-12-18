// Business details for the whole site: one business, Royal Auto Body and Sales.
// Values marked PLACEHOLDER still need the client's confirmation.

export const site = {
  name: 'Royal Auto Body and Sales',
  shortName: 'Royal Auto',
  tagline: 'Quality pre-owned cars and expert collision repair, all in one place.',
  domain: 'www.royalautomke.com', // client's domain, connected at launch
  phone: '(414) 555-0100', // PLACEHOLDER: confirm the public phone number
  email: 'info@example.com', // PLACEHOLDER (question 3)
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
  hours: [
    ['Mon – Fri', '8:00 AM – 6:00 PM'],
    ['Saturday', '9:00 AM – 3:00 PM'],
    ['Sunday', 'Closed'],
  ], // PLACEHOLDER
};

export const telHref = (phone: string = site.phone) => 'tel:' + phone.replace(/[^0-9+]/g, '');
export const fullAddress = () =>
  `${site.address.line1}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
export const directionsUrl = () =>
  `https://www.google.com/maps/dir/?api=1&destination=${site.geo.lat},${site.geo.lng}`;
