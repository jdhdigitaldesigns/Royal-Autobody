# Royal Auto Body & Sales website

Preview of the website for Royal Auto Body (collision repair) and its car sales lot.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## What is placeholder in this preview

Placeholders show with a yellow highlight on the site.

- `src/data/site.ts`: business names, address, phone numbers, emails and hours.
- `src/data/vehicles.ts`: 16 **sample** cars (2 per body type). Every detail is made up.
- `src/lib/photo.ts`: generates the "SAMPLE PHOTO" images (20 per car).
- `public/building-placeholder.svg`: stand-in for the building photo.
- Body shop service list, review numbers, logo and brand colors.
- Forms (contact, inquiry, financing, estimate) check required fields and show a
  thank-you message, but **send nothing yet**. Consent wording must be approved by the client.

## Not built yet (later steps)

- Admin page for the client to add/edit/sell cars and upload photos or a CSV.
- Automatic inventory feeds to CarGurus and Carsforsale.com.
- Secure delivery of form submissions to the shop.
- Connecting the client's domain (the preview has `noindex` set so search engines skip it).
