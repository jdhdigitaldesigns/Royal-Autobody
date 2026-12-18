# Royal Auto Body and Sales website

Preview of the website for Royal Auto Body and Sales: one business with pre-owned car sales and
collision repair. Domain at launch: www.royalautomke.com.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## What is placeholder in this preview

Placeholders show with a yellow highlight on the site.

- `src/data/site.ts`: address, phone number, email and hours.
- `src/data/vehicles.ts`: 16 **sample** cars (2 per body type). Every detail is made up.
- `src/lib/photo.ts`: generates the "SAMPLE PHOTO" images (20 per car).
- `src/data/repairs.ts`: the before/after photos are real; the car names and work descriptions need confirming.
- Body shop service list and the About Us text.
- Forms (contact, inquiry, financing, estimate) check required fields and show a
  thank-you message, but **send nothing yet**. Consent wording must be approved by the client.

## Real client assets

- `public/images/logo-*.png`, `crown-white.png`, `favicon.png`: from the client's logo. Brand navy is `#0b1033`.
- `public/images/building-*.jpg`: the shop and lot.
- `public/images/repair-*-before/after.jpg`: before/after repairs. Visible license plates were blurred.

## Inventory rules from the client

- Price is always shown.
- A sold car stays on the site marked SOLD until the client removes it. Sold cars must be left out of
  the CarGurus / Carsforsale.com feeds.

## Not built yet (later steps)

- Admin page for the client to add/edit/sell cars and upload photos or a CSV.
- Automatic inventory feeds to CarGurus and Carsforsale.com.
- Secure delivery of form submissions to the shop.
- Connecting the client's domain (the preview has `noindex` set so search engines skip it).
