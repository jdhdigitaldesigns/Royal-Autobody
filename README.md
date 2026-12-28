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
- `src/data/vehicles.ts`: the client's 3 real cars, from his Facebook Marketplace listings; photos in
  `public/images/inventory/`. VINs, MPG and some engines are still missing.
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

## Admin demo

`/admin` is a working **demo** of the owner's Inventory Manager (spreadsheet editing, photo upload and
reordering, mark sold / remove, CSV import/export, feed file preview). It saves only to the visitor's
browser (IndexedDB) and changes nothing on the live site. Logic: `src/lib/admin.ts`.

Feed files (Other sites tab → Preview the file):
- **CarGurus**: built to CarGurus' published requirements
  (https://www.cargurus.com/Cars/inventorylisting/feedFileRequirements.action): one CSV with every
  required car and dealer field plus the recommended optional ones. Still needed from the client: the
  real street address, the lead email (Dealer CRM Email), and CarGurus' FTP login (kept in Vercel env
  vars, never in this repo). `ROYALAUTO` is our own dealer ID, which CarGurus accepts.
- **Carsforsale.com**: example layout until Carsforsale sends its column list.

## Not built yet (later steps)

- Real VINs, engine (Kicks, Corolla) and MPG for the 3 real cars (stock #0226-0228), which their Facebook listings leave out.
- The real admin: owner login, database and photo storage behind the `/admin` demo, and site updates on publish.
- Automatic inventory feeds to CarGurus and Carsforsale.com.
- Admin **Settings → Listing sites** page, so the owner connects CarGurus and Carsforsale.com himself
  and the FTP logins never pass through the developer: he enters server, username and password;
  "Save & test" checks the connection; the password is stored encrypted, is never shown again
  (only "saved"), and can be replaced at any time. The nightly feed upload reads it from there.
- Secure delivery of form submissions to the shop.
- Connecting the client's domain (the preview has `noindex` set so search engines skip it).
