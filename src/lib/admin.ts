// Inventory Manager DEMO. Everything is kept in this browser (IndexedDB).
// In the real version these same actions save to a database and photo storage,
// rebuild the website, and send the feed files to the listing sites.

type Car = {
  id: string; status: 'Available' | 'Sold'; stock: string; vin: string; year: number | ''; make: string;
  model: string; trim: string; body: string; price: number | ''; mileage: number | ''; extColor: string;
  intColor: string; engine: string; transmission: string; drivetrain: string; fuel: string;
  mpgCity: number | ''; mpgHwy: number | ''; doors: number | ''; seats: number | '';
  description: string; features: string; photos: string[]; slug?: string;
};
type State = { draft: Car[]; published: Car[]; log: { t: string; msg: string }[]; lastSent: Record<string, string> };
type Col = { key: keyof Car; label: string; w: number; type?: 'number' | 'select'; options?: string[]; req?: boolean };

const KEY = 'royal-admin-demo-v2'; // v2: real cars only (v1 had the 16 sample cars)
type Dealer = {
  id: string; name: string; phone: string; domain: string; email: string;
  street: string; city: string; state: string; zip: string; lat: number; lng: number;
};
const { initial, config } = (window as any).__ADMIN__ as { initial: Car[]; config: { bodyTypes: string[]; dealer: Dealer } };

const COLS: Col[] = [
  { key: 'status', label: 'Status', w: 112, type: 'select', options: ['Available', 'Sold'] },
  { key: 'stock', label: 'Stock #', w: 86, req: true },
  { key: 'vin', label: 'VIN', w: 186, req: true },
  { key: 'year', label: 'Year', w: 72, type: 'number', req: true },
  { key: 'make', label: 'Make', w: 112, req: true },
  { key: 'model', label: 'Model', w: 128, req: true },
  { key: 'trim', label: 'Trim', w: 170 },
  { key: 'body', label: 'Body style', w: 128, type: 'select', options: config.bodyTypes, req: true },
  { key: 'price', label: 'Price $', w: 96, type: 'number', req: true },
  { key: 'mileage', label: 'Mileage', w: 96, type: 'number', req: true },
  { key: 'extColor', label: 'Exterior color', w: 160 },
  { key: 'intColor', label: 'Interior', w: 150 },
  { key: 'engine', label: 'Engine', w: 150 },
  { key: 'transmission', label: 'Transmission', w: 160 },
  { key: 'drivetrain', label: 'Drive', w: 84, type: 'select', options: ['FWD', 'RWD', 'AWD', '4WD'] },
  { key: 'fuel', label: 'Fuel', w: 104, type: 'select', options: ['Gasoline', 'Diesel', 'Hybrid', 'Electric', 'Flex Fuel'] },
  { key: 'mpgCity', label: 'MPG city', w: 78, type: 'number' },
  { key: 'mpgHwy', label: 'MPG hwy', w: 78, type: 'number' },
  { key: 'doors', label: 'Doors', w: 66, type: 'number' },
  { key: 'seats', label: 'Seats', w: 66, type: 'number' },
];
// Spreadsheet (CSV) columns: the grid columns plus the long text fields.
const CSV_COLS: { key: keyof Car; label: string }[] = [
  ...COLS.map((c) => ({ key: c.key, label: c.label.replace(' $', '') })),
  { key: 'description', label: 'Description' },
  { key: 'features', label: 'Features' },
];

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const money = (n: unknown) => (n === '' || n == null ? '' : '$' + Number(n).toLocaleString('en-US'));
const now = () => new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const absUrl = (u: string, car: Car, i: number) =>
  u.startsWith('data:') ? `https://${config.dealer.domain}/photos/${car.stock}/${i + 1}.jpg`
  : u.startsWith('/') ? `https://${config.dealer.domain}${u}` : u;

let state: State;
let editingId: string | null = null;
let toastTimer = 0;

// The demo keeps its data in this browser's IndexedDB. localStorage holds only about 5 MB,
// which a few cars of real photos fill up; IndexedDB has room for hundreds of photos.
const DB = 'royal-admin-demo';
function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const r = db.transaction('kv').objectStore('kv').get(key);
    r.onsuccess = () => resolve(r.result as T | undefined);
    r.onerror = () => reject(r.error);
  });
}
async function idbPut(key: string, value: unknown): Promise<void> {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}
async function idbClear(): Promise<void> {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').clear();
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

async function load(): Promise<State> {
  try {
    const s = await idbGet<State>(KEY);
    if (s?.draft) return s;
    // Move data over from the earlier localStorage version of the demo.
    const old = JSON.parse(localStorage.getItem(KEY) || 'null');
    localStorage.removeItem(KEY);
    if (old?.draft) return old;
  } catch {}
  return { draft: clone(initial), published: clone(initial), log: [{ t: now(), msg: `Demo started with ${initial.length} vehicles.` }], lastSent: {} };
}

// Writes go one at a time, so a slow write can never overwrite a newer one.
let saving = Promise.resolve();
function save() {
  const snapshot = clone(state);
  saving = saving.then(() => idbPut(KEY, snapshot)).catch(() => {
    toast('Your changes could not be saved: this browser is out of demo storage space. Remove a few photos, or click Reset demo.', true);
  });
}
function toast(msg: string, err = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', err);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.hidden = true), 4200);
}
function addLog(msg: string) {
  state.log.unshift({ t: now(), msg });
  state.log = state.log.slice(0, 60);
}

// ---------- validation & change tracking ----------
function invalid(car: Car, key: keyof Car) {
  const col = COLS.find((c) => c.key === key);
  const v = car[key];
  if (col?.req && (v === '' || v == null)) return true;
  if (key === 'vin' && String(v).length !== 17) return true;
  if (key === 'year' && v !== '' && (Number(v) < 1980 || Number(v) > new Date().getFullYear() + 1)) return true;
  return false;
}

// CarGurus feed fields (from cargurus.com/Cars/inventorylisting/feedFileRequirements.action).
// Only available cars are sent, so sold cars are never flagged.
const CG_NEED: (keyof Car)[] = ['stock', 'vin', 'year', 'make', 'model', 'trim', 'price', 'mileage', 'extColor', 'transmission', 'description', 'features', 'photos'];
const CG_REC: (keyof Car)[] = ['intColor', 'engine'];
const CG_LABEL: Partial<Record<keyof Car, string>> = { description: 'Description', features: 'Features / options', photos: 'Photos' };
const blank = (v: unknown) => (Array.isArray(v) ? v.length === 0 : v === '' || v == null || String(v).trim() === '');
/** 'need' = CarGurus requires it, 'rec' = CarGurus recommends it, '' = fine. */
function cg(car: Car, key: keyof Car): '' | 'need' | 'rec' {
  if (car.status !== 'Available') return '';
  if (CG_NEED.includes(key) && (blank(car[key]) || (key === 'vin' && String(car.vin).length !== 17))) return 'need';
  if (CG_REC.includes(key) && blank(car[key])) return 'rec';
  return '';
}
const cgClass = (car: Car, key: keyof Car) => ({ need: 'cg-need', rec: 'cg-rec', '': '' })[cg(car, key)];
const cgTitle = (car: Car, key: keyof Car) =>
  ({ need: ' title="Needed for CarGurus"', rec: ' title="CarGurus recommends filling this in"', '': '' })[cg(car, key)];
const colLabel = (key: keyof Car) => CG_LABEL[key] ?? COLS.find((c) => c.key === key)?.label.replace(' $', '') ?? key;
function cgMissing(car: Car) {
  return { need: CG_NEED.filter((k) => cg(car, k) === 'need').map(colLabel), rec: CG_REC.filter((k) => cg(car, k) === 'rec').map(colLabel) };
}
function cgDealerMissing() {
  const d = config.dealer, out: string[] = [];
  if (/example/i.test(d.street)) out.push('Street address (still a placeholder)');
  if (/example\.com$/i.test(d.email)) out.push('Lead email for CarGurus inquiries (still a placeholder)');
  out.push('CarGurus FTP login (CarGurus sends this when the feed is set up)');
  return out;
}

const pub = (id: string) => state.published.find((c) => c.id === id);
function changed(car: Car, key: keyof Car) {
  const p = pub(car.id);
  return !p || JSON.stringify(p[key]) !== JSON.stringify(car[key]);
}
function unsavedCount() {
  const changedCars = state.draft.filter((c) => { const p = pub(c.id); return !p || JSON.stringify(p) !== JSON.stringify(c); }).length;
  const removed = state.published.filter((p) => !state.draft.some((c) => c.id === p.id)).length;
  return changedCars + removed;
}
function refreshStatus() {
  const n = unsavedCount();
  const u = $('#unsaved');
  u.hidden = !n;
  u.textContent = `${n} unsaved change${n === 1 ? '' : 's'}`;
  const avail = state.draft.filter((c) => c.status === 'Available').length;
  $('#counts').textContent = `${state.draft.length} vehicles · ${avail} available · ${state.draft.length - avail} sold`;
  const feedCount = `${state.published.filter((c) => c.status === 'Available').length} available cars (sold cars left out)`;
  $('#cfs-count').textContent = feedCount;
  $('#cg-count').textContent = feedCount;
  $('#cfs-last').textContent = state.lastSent['Carsforsale.com'] || 'Never';
  const gaps = state.draft.map((c) => ({ c, m: cgMissing(c) })).filter((x) => x.m.need.length || x.m.rec.length);
  const needCars = gaps.filter((x) => x.m.need.length).length;
  const pill = $('#cg-pill');
  pill.hidden = !needCars;
  pill.textContent = `${needCars} car${needCars === 1 ? '' : 's'} missing CarGurus info`;
  $('#cg-missing').innerHTML = `
    <h3>Still needed for CarGurus</h3>
    <ul>${cgDealerMissing().map((t) => `<li><b>Dealer:</b> ${esc(t)}</li>`).join('')}
    ${gaps.map(({ c, m }) => `<li><b>${esc(c.stock)} ${esc(c.year)} ${esc(c.make)} ${esc(c.model)}:</b> ${
      [m.need.length ? `needs ${esc(m.need.join(', '))}` : '', m.rec.length ? `<span class="muted">recommended: ${esc(m.rec.join(', '))}</span>` : ''].filter(Boolean).join('; ')}</li>`).join('')}
    </ul>${gaps.length ? '' : '<p class="small">Every available car has what CarGurus needs.</p>'}`;
  $('#log').innerHTML = state.log.map((l) => `<li><time>${esc(l.t)}</time><span>${esc(l.msg)}</span></li>`).join('');
}

// ---------- spreadsheet ----------
function renderHead() {
  $('#sheet thead').innerHTML = `<tr><th class="sticky">Photos</th>${COLS.map((c) => `<th style="min-width:${c.w}px">${esc(c.label)}${c.req ? ' <span class="req">*</span>' : ''}</th>`).join('')}<th></th></tr>`;
}
function cellHtml(car: Car, c: Col) {
  const cls = [changed(car, c.key) ? 'changed' : '', invalid(car, c.key) ? 'invalid' : '', cgClass(car, c.key)].join(' ');
  const v = car[c.key] as string | number;
  const attrs = `data-id="${car.id}" data-key="${c.key}" aria-label="${esc(c.label)}"${cgTitle(car, c.key)}`;
  if (c.type === 'select') {
    const opts = c.options!.includes(String(v)) || v === '' ? c.options! : [String(v), ...c.options!];
    return `<td class="${cls}"><select ${attrs}>${v === '' ? '<option value="">—</option>' : ''}${opts.map((o) => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></td>`;
  }
  return `<td class="${cls}"><input ${attrs} ${c.type === 'number' ? 'inputmode="numeric"' : ''} value="${esc(v)}" /></td>`;
}
function rowHtml(car: Car) {
  const ph = car.photos[0]
    ? `<img src="${esc(car.photos[0])}" alt="" loading="lazy" /><span>${car.photos.length} 📷</span>`
    : `<span class="noph">Add photos</span><span>0 📷</span>`;
  return `<tr data-row="${car.id}" class="${car.status === 'Sold' ? 'sold' : ''} ${pub(car.id) ? '' : 'new'}">
    <td class="sticky"><button class="ph-cell ${cgClass(car, 'photos')}" data-edit="${car.id}" type="button" title="${cg(car, 'photos') ? 'Needed for CarGurus: add photos' : 'Photos & full details'}">${ph}</button></td>
    ${COLS.map((c) => cellHtml(car, c)).join('')}
    <td><div class="row-actions"><button data-edit="${car.id}" type="button">Edit</button><button class="del" data-del="${car.id}" type="button" title="Remove from website">🗑</button></div></td>
  </tr>`;
}
function visibleCars() {
  const q = ($<HTMLInputElement>('#search').value || '').toLowerCase().trim();
  const show = $<HTMLSelectElement>('#show').value;
  return state.draft.filter((c) =>
    (show === 'all' || c.status === show) &&
    (!q || `${c.stock} ${c.vin} ${c.year} ${c.make} ${c.model} ${c.trim}`.toLowerCase().includes(q)));
}
function render() {
  $('#sheet tbody').innerHTML = visibleCars().map(rowHtml).join('');
  refreshStatus();
}
function updateRow(id: string) {
  const tr = document.querySelector(`tr[data-row="${id}"]`);
  const car = state.draft.find((c) => c.id === id);
  if (tr && car) tr.outerHTML = rowHtml(car);
}
function setValue(car: Car, key: keyof Car, raw: string) {
  const col = COLS.find((c) => c.key === key);
  (car as any)[key] = col?.type === 'number' ? (raw.trim() === '' ? '' : Number(raw.replace(/[^0-9.]/g, ''))) : raw;
}

function wireSheet() {
  const tbody = $('#sheet tbody');
  const onEdit = (e: Event) => {
    const el = e.target as HTMLInputElement | HTMLSelectElement;
    const { id, key } = el.dataset;
    if (!id || !key) return;
    const car = state.draft.find((c) => c.id === id)!;
    setValue(car, key as keyof Car, el.value);
    const td = el.closest('td')!;
    td.classList.toggle('changed', changed(car, key as keyof Car));
    td.classList.toggle('invalid', invalid(car, key as keyof Car));
    td.classList.toggle('cg-need', cg(car, key as keyof Car) === 'need');
    td.classList.toggle('cg-rec', cg(car, key as keyof Car) === 'rec');
    if (key === 'status') { updateRow(car.id); el.blur(); }
    save();
    refreshStatus();
  };
  tbody.addEventListener('input', onEdit);
  tbody.addEventListener('change', onEdit);
  tbody.addEventListener('keydown', (e) => {
    const el = e.target as HTMLInputElement;
    if (e.key !== 'Enter' || el.tagName !== 'INPUT') return;
    e.preventDefault();
    const tr = el.closest('tr')!.nextElementSibling;
    tr?.querySelector<HTMLInputElement>(`[data-key="${el.dataset.key}"]`)?.focus();
  });
  tbody.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('button');
    if (!t) return;
    if (t.dataset.edit) openEditor(t.dataset.edit);
    if (t.dataset.del) removeCar(t.dataset.del);
  });
  $('#search').addEventListener('input', render);
  $('#show').addEventListener('change', render);
}

function nextStock() {
  const nums = state.draft.map((c) => Number(c.stock.replace(/\D/g, '')) || 0);
  return 'RA' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function blankCar(): Car {
  return {
    id: 'n' + Date.now().toString(36), status: 'Available', stock: nextStock(), vin: '', year: '', make: '', model: '',
    trim: '', body: '', price: '', mileage: '', extColor: '', intColor: '', engine: '', transmission: '', drivetrain: '',
    fuel: 'Gasoline', mpgCity: '', mpgHwy: '', doors: '', seats: '', description: '', features: '', photos: [],
  };
}
function addCar() {
  const car = blankCar();
  state.draft.unshift(car);
  $<HTMLInputElement>('#search').value = '';
  $<HTMLSelectElement>('#show').value = 'all';
  save();
  render();
  document.querySelector<HTMLInputElement>(`[data-id="${car.id}"][data-key="vin"]`)?.focus();
  toast(`New vehicle ${car.stock} added at the top. Fill in the row, or click its photo box to add photos.`);
}
function removeCar(id: string) {
  const car = state.draft.find((c) => c.id === id);
  if (!car) return;
  if (!confirm(`Remove ${car.year} ${car.make} ${car.model} (${car.stock}) from the website completely?\n\nTip: to keep it on the website with a SOLD banner, set Status to "Sold" instead.`)) return;
  state.draft = state.draft.filter((c) => c.id !== id);
  save();
  render();
  if (editingId === id) $<HTMLDialogElement>('#editor').close();
}

function publish() {
  const bad = state.draft.find((c) => COLS.some((col) => invalid(c, col.key)));
  if (bad) {
    render();
    const col = COLS.find((col) => invalid(bad, col.key))!;
    toast(`${bad.stock || 'A new vehicle'}: please fix "${col.label}"${col.key === 'vin' ? ' (a VIN is 17 characters)' : ''} before publishing.`, true);
    document.querySelector<HTMLElement>(`[data-id="${bad.id}"][data-key="${col.key}"]`)?.focus();
    return;
  }
  const n = unsavedCount();
  if (!n) { toast('Nothing to publish: the website already matches.'); return; }
  const added = state.draft.filter((c) => !pub(c.id)).length;
  const removed = state.published.filter((p) => !state.draft.some((c) => c.id === p.id)).length;
  const soldNow = state.draft.filter((c) => c.status === 'Sold' && pub(c.id)?.status === 'Available').length;
  state.published = clone(state.draft);
  const parts = [added && `${added} added`, soldNow && `${soldNow} marked sold`, removed && `${removed} removed`].filter(Boolean).join(', ');
  addLog(`Published ${n} change${n === 1 ? '' : 's'}${parts ? ` (${parts})` : ''}. Website updated. Listing sites will get the new file at the next send.`);
  save();
  render();
  toast(`✓ Published. In the real version the website updates within about a minute. (Demo: nothing was changed.)`);
}

// ---------- vehicle editor & photos ----------
function editingCar() { return state.draft.find((c) => c.id === editingId)!; }
function openEditor(id: string) {
  editingId = id;
  const car = editingCar();
  $('#ed-title').textContent = car.make ? `${car.year} ${car.make} ${car.model} · ${car.stock}` : `New vehicle · ${car.stock}`;
  $('#ed-fields').innerHTML = COLS.map((c) => {
    const v = car[c.key] as string | number;
    const ctl = c.type === 'select'
      ? `<select id="f-${c.key}" data-key="${c.key}">${v === '' ? '<option value="">Choose…</option>' : ''}${c.options!.map((o) => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input id="f-${c.key}" data-key="${c.key}" value="${esc(v)}" ${c.type === 'number' ? 'inputmode="numeric"' : ''} />`;
    return `<div class="${invalid(car, c.key) ? 'invalid' : ''} ${cgClass(car, c.key)}" data-field="${c.key}"><label for="f-${c.key}">${esc(c.label)}${c.req ? ' <span class="req">*</span>' : ''}${CG_NEED.includes(c.key) ? ' <span class="cg-tag" title="CarGurus needs this">CarGurus</span>' : ''}</label>${ctl}</div>`;
  }).join('');
  $<HTMLTextAreaElement>('#ed-desc').value = car.description;
  $<HTMLTextAreaElement>('#ed-feat').value = car.features;
  renderPhotos();
  renderPreview();
  markEditorCG();
  $<HTMLDialogElement>('#editor').showModal();
}
// Orange marks in the editor for blank fields CarGurus needs (or recommends).
function markEditorCG() {
  const car = editingCar();
  document.querySelectorAll<HTMLElement>('#ed-fields [data-field]').forEach((d) => {
    const k = d.dataset.field as keyof Car;
    d.classList.toggle('cg-need', cg(car, k) === 'need');
    d.classList.toggle('cg-rec', cg(car, k) === 'rec');
  });
  for (const [k, id] of [['description', 'ed-desc'], ['features', 'ed-feat'], ['photos', 'drop']] as [keyof Car, string][])
    $(`#${id}`).classList.toggle('cg-need', cg(car, k) === 'need');
}
function renderPreview() {
  const car = editingCar();
  const sold = car.status === 'Sold';
  $('#pv').innerHTML = `<div class="pv-img">${sold ? '<span class="sold-ribbon">SOLD</span>' : ''}${car.photos[0] ? `<img src="${esc(car.photos[0])}" alt="" />` : ''}</div>
    <div class="pv-body"><h4>${esc(car.year)} ${esc(car.make || 'Make')} ${esc(car.model || 'Model')}</h4><p class="t">${esc(car.trim)}</p>
    <p class="p">${money(car.price) || '$—'} ${sold ? '<span class="sold-tag">SOLD</span>' : ''}</p><p class="m">${car.mileage !== '' ? Number(car.mileage).toLocaleString('en-US') + ' mi' : ''} ${esc(car.drivetrain)}</p></div>`;
  $('#ed-sold').textContent = sold ? '↺ Mark as available again' : '✓ Mark as SOLD';
}
function renderPhotos() {
  const car = editingCar();
  $('#ph-count').textContent = `(${car.photos.length})`;
  $('#ph-grid').innerHTML = car.photos.map((p, i) => `
    <div class="pht${i === 0 ? ' main' : ''}" draggable="true" data-i="${i}">
      <img src="${esc(p)}" alt="Photo ${i + 1}" />
      <span class="n">${i === 0 ? 'Main photo' : i + 1}</span>
      <div class="tools">
        <button type="button" data-mv="-1" data-i="${i}" aria-label="Move left">◀</button>
        ${i ? `<button type="button" data-main="${i}">★ Main</button>` : '<span></span>'}
        <button type="button" data-mv="1" data-i="${i}" aria-label="Move right">▶</button>
        <button type="button" class="x" data-x="${i}" aria-label="Delete photo">✕</button>
      </div>
    </div>`).join('');
}
function movePhoto(from: number, to: number) {
  const car = editingCar();
  if (to < 0 || to >= car.photos.length || from === to) return;
  const [p] = car.photos.splice(from, 1);
  car.photos.splice(to, 0, p);
  afterPhotoChange();
}
function afterPhotoChange() { save(); renderPhotos(); renderPreview(); markEditorCG(); refreshStatus(); }

// Shrink a photo in the browser before storing it (the real version does this on upload too).
function shrink(file: File, max = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      resolve(cv.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
async function addPhotos(files: FileList | File[]) {
  const car = editingCar();
  const list = [...files].filter((f) => f.type.startsWith('image/'));
  if (!list.length) return;
  toast(`Adding ${list.length} photo${list.length === 1 ? '' : 's'}…`);
  for (const f of list) {
    try { car.photos.push(await shrink(f)); } catch { toast(`Couldn't read ${f.name}.`, true); }
  }
  afterPhotoChange();
  toast(`Added ${list.length} photo${list.length === 1 ? '' : 's'}. Drag to reorder; the first one is the main photo.`);
}

function wireEditor() {
  const dlg = $<HTMLDialogElement>('#editor');
  const onField = (e: Event) => {
    const el = e.target as HTMLInputElement;
    const car = editingCar();
    if (el.id === 'ed-desc') car.description = el.value;
    else if (el.id === 'ed-feat') car.features = el.value;
    else if (el.dataset.key) {
      setValue(car, el.dataset.key as keyof Car, el.value);
      el.parentElement!.classList.toggle('invalid', invalid(car, el.dataset.key as keyof Car));
    } else return;
    save(); renderPreview(); markEditorCG(); refreshStatus();
  };
  $('#ed-form').addEventListener('input', onField);
  $('#ed-form').addEventListener('change', onField);
  dlg.addEventListener('close', () => { if (editingId) updateRow(editingId); refreshStatus(); editingId = null; });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('#ed-sold').addEventListener('click', () => {
    const car = editingCar();
    car.status = car.status === 'Sold' ? 'Available' : 'Sold';
    const sel = $<HTMLSelectElement>('#f-status'); if (sel) sel.value = car.status;
    save(); renderPreview(); markEditorCG(); refreshStatus();
  });
  $('#ed-delete').addEventListener('click', () => editingId && removeCar(editingId));

  const input = $<HTMLInputElement>('#ph-file');
  input.addEventListener('change', () => { if (input.files) addPhotos(input.files); input.value = ''; });
  const drop = $('#drop');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer?.files.length) addPhotos(e.dataTransfer.files); });

  const grid = $('#ph-grid');
  grid.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const car = editingCar();
    if (b.dataset.mv) movePhoto(Number(b.dataset.i), Number(b.dataset.i) + Number(b.dataset.mv));
    if (b.dataset.main) movePhoto(Number(b.dataset.main), 0);
    if (b.dataset.x) { car.photos.splice(Number(b.dataset.x), 1); afterPhotoChange(); }
  });
  let dragFrom = -1;
  grid.addEventListener('dragstart', (e) => {
    const ph = (e.target as HTMLElement).closest<HTMLElement>('.pht');
    if (!ph) return;
    dragFrom = Number(ph.dataset.i);
    ph.classList.add('dragging');
    e.dataTransfer?.setData('text/plain', String(dragFrom));
  });
  grid.addEventListener('dragover', (e) => {
    const ph = (e.target as HTMLElement).closest<HTMLElement>('.pht');
    if (dragFrom < 0 || !ph) return;
    e.preventDefault();
    grid.querySelectorAll('.dropto').forEach((x) => x.classList.remove('dropto'));
    ph.classList.add('dropto');
  });
  grid.addEventListener('drop', (e) => {
    const ph = (e.target as HTMLElement).closest<HTMLElement>('.pht');
    if (dragFrom < 0 || !ph) return;
    e.preventDefault();
    movePhoto(dragFrom, Number(ph.dataset.i));
    dragFrom = -1;
  });
  grid.addEventListener('dragend', () => { dragFrom = -1; renderPhotos(); });
}

// ---------- CSV import / export & feed files ----------
const csvCell = (v: unknown) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const toCSV = (rows: unknown[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
function parseCSV(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}
function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const stamp = () => new Date().toISOString().slice(0, 10);

function importCSV(text: string) {
  const out = $('#csv-result');
  const rows = parseCSV(text.replace(/^\ufeff/, ''));
  if (rows.length < 2) { out.hidden = false; out.className = 'io-result err'; out.textContent = 'That file has no vehicle rows.'; return; }
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  const map = rows[0].map((h) => CSV_COLS.find((c) => norm(c.label) === norm(h) || norm(String(c.key)) === norm(h))?.key);
  if (!map.includes('stock')) { out.hidden = false; out.className = 'io-result err'; out.textContent = 'The first row must have the column names from the template, including "Stock #".'; return; }
  let added = 0, updated = 0;
  for (const r of rows.slice(1)) {
    const stockIdx = map.indexOf('stock');
    const stock = (r[stockIdx] || '').trim();
    let car = stock ? state.draft.find((c) => c.stock.toLowerCase() === stock.toLowerCase()) : undefined;
    if (!car) { car = blankCar(); car.id += added; state.draft.unshift(car); added++; } else updated++;
    map.forEach((key, i) => {
      if (!key || r[i] == null) return;
      const v = r[i].trim();
      if (key === 'features') car!.features = v.split(/\s*\|\s*|\n/).join('\n');
      else if (key === 'status') car!.status = /sold/i.test(v) ? 'Sold' : 'Available';
      else setValue(car!, key, v);
    });
  }
  save(); render();
  out.hidden = false; out.className = 'io-result';
  out.textContent = `✓ ${added} added and ${updated} updated. Check them on the Inventory tab, add photos, then click "Save & publish".`;
  addLog(`Spreadsheet imported: ${added} added, ${updated} updated (not yet published).`);
  refreshStatus();
}

// Photo links as the listing sites will get them. In the real version uploaded photos
// are saved as JPEGs at /photos/{stock}/{n}.jpg.
const feedPhotos = (c: Car) => c.photos.map((p, i) => absUrl(p, c, i));
const optionsList = (c: Car) => c.features.split('\n').map((f) => f.trim()).filter(Boolean);

// CarGurus layout, from their feed requirements page
// (cargurus.com/Cars/inventorylisting/feedFileRequirements.action).
// One file holds the cars and the dealer details. Order and exact header names don't matter
// to CarGurus, and extra columns are allowed, but every required field must be present.
function carGurusFeed(cars: Car[]) {
  const d = config.dealer;
  const cols: [string, (c: Car) => unknown][] = [
    // required car fields
    ['VIN', (c) => c.vin], ['Make', (c) => c.make], ['Model', (c) => c.model], ['Year', (c) => c.year],
    ['Trim', (c) => c.trim], ['Price', (c) => c.price], ['Mileage', (c) => c.mileage],
    ['Image URLs', (c) => feedPhotos(c).join('|')], ['Exterior Color', (c) => c.extColor],
    ['Dealer Comments', (c) => c.description], ['Stock Number', (c) => c.stock],
    ['Transmission Type', (c) => c.transmission], ['Installed Options', (c) => optionsList(c).join(', ')],
    // required dealer fields
    ['Dealer ID', () => d.id], ['Dealer Name', () => d.name], ['Dealer Street Address', () => d.street],
    ['Dealer City', () => d.city], ['Dealer State', () => d.state], ['Dealer ZIP', () => d.zip],
    ['Dealer CRM Email', () => d.email],
    // recommended optional fields
    ['Main Image', (c) => feedPhotos(c)[0] ?? ''], ['Interior Color', (c) => c.intColor], ['Engine', (c) => c.engine],
    ['Is New', () => 'N'], ['Certified', () => 'N'],
    ['Dealer Latitude', () => d.lat], ['Dealer Longitude', () => d.lng],
    ['Dealer Phone Number', () => d.phone], ['Dealer Website URL', () => `https://${d.domain}`],
    // extras CarGurus allows; they help match the car to the right listing
    ['Body Style', (c) => c.body], ['Drivetrain', (c) => c.drivetrain], ['Fuel Type', (c) => c.fuel],
    ['Doors', (c) => c.doors], ['City MPG', (c) => c.mpgCity], ['Highway MPG', (c) => c.mpgHwy],
  ];
  return toCSV([cols.map(([h]) => h), ...cars.map((c) => cols.map(([, f]) => f(c)))]);
}

// Carsforsale.com: example layout until they send their column list; we match it when we set up the feed.
function carsForSaleFeed(cars: Car[]) {
  const head = ['DealerName', 'DealerPhone', 'StockNumber', 'VIN', 'Year', 'Make', 'Model', 'Trim', 'BodyStyle', 'Price', 'Mileage',
    'ExteriorColor', 'InteriorColor', 'Engine', 'Transmission', 'Drivetrain', 'FuelType', 'CityMPG', 'HighwayMPG', 'Doors',
    'Description', 'Options', 'PhotoURLs'];
  const rows = cars.map((c) => [
    config.dealer.name, config.dealer.phone, c.stock, c.vin, c.year, c.make, c.model, c.trim, c.body, c.price, c.mileage,
    c.extColor, c.intColor, c.engine, c.transmission, c.drivetrain, c.fuel, c.mpgCity, c.mpgHwy, c.doors,
    c.description, optionsList(c).join('|'), feedPhotos(c).join('|'),
  ]);
  return toCSV([head, ...rows]);
}

// Only available cars go out; sold cars drop off the listing sites.
function feedCSV(siteKey: string) {
  const cars = state.published.filter((c) => c.status === 'Available');
  return siteKey === 'cargurus' ? carGurusFeed(cars) : carsForSaleFeed(cars);
}

function wireIO() {
  $('#dl-template').addEventListener('click', () => download('royal-inventory-template.csv',
    toCSV([CSV_COLS.map((c) => c.label), ['Available', 'RA101', '1HGCV1F30KA000000', '2019', 'Honda', 'Accord', 'EX 1.5T', 'Sedan', '21995', '48210', 'Modern Steel Metallic', 'Black Cloth', '1.5L Turbo I4', 'CVT Automatic', 'FWD', 'Gasoline', '30', '38', '4', '5', 'One owner, clean title.', 'Backup Camera|Heated Seats|Apple CarPlay']])));
  $('#dl-all').addEventListener('click', () => download(`royal-inventory-${stamp()}.csv`,
    toCSV([CSV_COLS.map((c) => c.label), ...state.draft.map((c) => CSV_COLS.map((col) => col.key === 'features' ? c.features.split('\n').filter(Boolean).join('|') : c[col.key]))])));
  const f = $<HTMLInputElement>('#csv-file');
  f.addEventListener('change', async () => { if (f.files?.[0]) importCSV(await f.files[0].text()); f.value = ''; });
  document.querySelectorAll<HTMLButtonElement>('[data-feed]').forEach((b) =>
    b.addEventListener('click', () => download(`royalauto_${b.dataset.feed}_${stamp()}.csv`, feedCSV(b.dataset.feed!))));
  document.querySelectorAll<HTMLButtonElement>('[data-send]').forEach((b) =>
    b.addEventListener('click', () => {
      const site = b.dataset.send!;
      const n = state.published.filter((c) => c.status === 'Available').length;
      const sold = state.published.length - n;
      state.lastSent[site] = now();
      addLog(`Demo: would send ${n} available cars to ${site} by FTP (${sold} sold cars left out). Nothing was actually sent.`);
      save(); refreshStatus();
      toast(`Demo: ${n} cars would be sent to ${site}. In the real version this happens automatically every night.`);
    }));
}

function wireTabs() {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('.tab')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', String(x === t)); });
    document.querySelectorAll<HTMLElement>('.panel').forEach((p) => (p.hidden = p.id !== `tab-${t.dataset.tab}`));
  }));
}

export async function startAdmin() {
  state = await load();
  renderHead();
  render();
  wireSheet();
  wireEditor();
  wireIO();
  wireTabs();
  $('#add').addEventListener('click', addCar);
  $('#publish').addEventListener('click', publish);
  $('#reset-demo').addEventListener('click', () => {
    if (!confirm(`Reset the demo back to the original ${initial.length} vehicles? Your demo changes in this browser will be lost.`)) return;
    idbClear().catch(() => {}).finally(() => location.reload());
  });
}
