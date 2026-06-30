// Postcodehub — data pipeline
// Reads raw source JSON (MIT, Vickylove5223/Nigeria-Dataset) and normalizes it into a
// slug-based hierarchy (Region -> State -> LGA -> Town) with unique PostalCode pages.
// Output: src/data/*.json consumed by Astro templates.
// No fabricated data: entities without a real 6-digit postal code are flagged and excluded
// from code-bearing detail pages (Google guideline compliance).

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RAW = path.join(__dirname, '..', 'data', 'sources', 'nigeria-data.json');
const OUT = path.join(__dirname, '..', 'src', 'data');
fs.mkdirSync(OUT, { recursive: true });

const raw = JSON.parse(fs.readFileSync(RAW, 'utf8'));

// Well-known state capital coordinates (geographic facts) for maps. ODbL-free.
const STATE_COORDS = {
  Abia: [5.5264, 7.4929], Adamawa: [9.2035, 12.4954], 'Akwa Ibom': [5.0383, 7.9113],
  Anambra: [6.2102, 7.0688], Bauchi: [10.3158, 9.8443], Bayelsa: [6.3342, 6.2678],
  Benue: [7.7322, 8.5393], Borno: [11.8333, 13.1517], 'Cross River': [4.9623, 8.3217],
  Delta: [6.2052, 6.7339], Ebonyi: [6.3233, 8.1174], Edo: [6.335, 5.6037],
  Ekiti: [7.6222, 5.2217], Enugu: [6.4596, 7.5389], 'FCT': [9.0765, 7.3986], 'FCT-Abuja': [9.0765, 7.3986],
  Gombe: [10.2884, 11.1672], Imo: [5.4827, 7.0346], Jigawa: [11.7609, 9.3396],
  Kaduna: [10.5222, 7.4383], Kano: [12.0022, 8.592], Katsina: [12.9894, 7.6019],
  Kebbi: [12.4539, 4.1976], Kogi: [7.8024, 6.7333], Kwara: [8.5, 4.55],
  Lagos: [6.6018, 3.3515], Nasarawa: [8.4866, 8.3381], Niger: [9.6138, 6.5558],
  Ogun: [7.1571, 3.3515], Ondo: [7.2526, 5.1931], Osun: [7.7758, 4.5604],
  Oyo: [7.3776, 3.947], Plateau: [9.9314, 8.8919], Rivers: [4.8156, 7.0428],
  Sokoto: [13.0623, 5.2339], Taraba: [8.8945, 11.3634], Yobe: [11.7447, 11.7628],
  Zamfara: [12.1678, 6.6745],
};

const slugify = (s) =>
  String(s).toLowerCase()
    .replace(/['’.()]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const isCode = (v) => /^\d{6}$/.test(String(v || ''));

// --- Build regions ---
const regionMap = new Map();
for (const s of raw.states) {
  const r = s.region || 'Other';
  if (!regionMap.has(r)) regionMap.set(r, { name: r, slug: slugify(r), states: [] });
  regionMap.get(r).states.push(s.name);
}
const regions = [...regionMap.values()].map((r) => ({
  name: r.name, slug: r.slug, stateCount: r.states.length, stateNames: r.states,
}));

// --- Build states / lgas / towns with slug uniqueness ---
const uniqueCodes = new Map(); // code -> [{town,lga,state}]
const states = [];
const lgaSlugSeen = new Map();   // stateSlug -> Set(lgaSlug)
const townSlugSeen = new Map();  // lgaKey -> Set(townSlug)

for (const s of raw.states) {
  const stateSlug = slugify(s.name);
  const lgas = [];
  const lgaSeen = new Set();
  (s.lgas || []).forEach((l) => {
    const lgaName = l.name || (typeof l === 'string' ? l : 'Unknown');
    let lgaSlug = slugify(lgaName);
    const seen = lgaSlugSeen.get(stateSlug) || new Set();
    let n = 1;
    while (seen.has(lgaSlug)) lgaSlug = `${slugify(lgaName)}-${++n}`;
    seen.add(lgaSlug); lgaSlugSeen.set(stateSlug, seen);

    const towns = [];
    const townSeen = new Set();
    (l.towns || []).forEach((t) => {
      const tName = typeof t === 'string' ? t : t.name;
      const tCode = typeof t === 'string' ? null : t.postalCode;
      if (!tName) return;
      let tSlug = slugify(tName);
      let k = 1;
      while (townSeen.has(tSlug)) tSlug = `${slugify(tName)}-${++k}`;
      townSeen.add(tSlug);
      towns.push({ name: tName, slug: tSlug, postalCode: isCode(tCode) ? String(tCode) : null });
      if (isCode(tCode)) {
        const key = String(tCode);
        if (!uniqueCodes.has(key)) uniqueCodes.set(key, []);
        uniqueCodes.get(key).push({ town: tName, lga: lgaName, state: s.name });
      }
    });

    // Register LGA-level code into the global code index (LGA HQ).
    if (isCode(l.postalCode)) {
      const key = String(l.postalCode);
      if (!uniqueCodes.has(key)) uniqueCodes.set(key, []);
      uniqueCodes.get(key).push({ town: lgaName, lga: lgaName, state: s.name });
    }

    lgas.push({
      name: lgaName, slug: lgaSlug,
      postalCode: isCode(l.postalCode) ? String(l.postalCode) : null,
      hasCode: isCode(l.postalCode) || towns.some((t) => t.postalCode),
      townCount: towns.length, towns,
    });
  });

  const lgaWithCode = lgas.filter((l) => l.hasCode).length;

  // Register state capital code into the global code index.
  if (isCode(s.postalCode)) {
    const key = String(s.postalCode);
    if (!uniqueCodes.has(key)) uniqueCodes.set(key, []);
    uniqueCodes.get(key).push({ town: s.capital || s.name, lga: s.capital || s.name, state: s.name });
  }

  states.push({
    id: s.id, name: s.name, slug: stateSlug,
    capital: s.capital || null, slogan: s.slogan || null,
    region: s.region, regionSlug: slugify(s.region),
    created: s.created || null,
    postalCode: isCode(s.postalCode) ? String(s.postalCode) : null,
    lat: STATE_COORDS[s.name]?.[0] ?? null,
    lng: STATE_COORDS[s.name]?.[1] ?? null,
    lgaCount: lgas.length,
    lgaWithCodeCount: lgaWithCode,
    townCount: lgas.reduce((a, l) => a + l.townCount, 0),
    lgas,
  });
}

// --- Build flat postal-code index ---
const codes = [...uniqueCodes.entries()]
  .map(([code, locs]) => ({
    code,
    slug: code,
    locationCount: locs.length,
    locations: locs.map((x) => ({
      town: x.town,
      townSlug: slugify(x.town),
      lga: x.lga, lgaSlug: slugify(x.lga),
      state: x.state, stateSlug: slugify(x.state),
    })),
  }))
  .sort((a, b) => a.code.localeCompare(b.code));

// --- SEO description helpers (unique, useful, non-templated-sounding) ---
function lgaSeo(lga, state) {
  const c = lga.postalCode;
  const townList = lga.towns.filter((t) => t.postalCode).map((t) => t.name).slice(0, 5);
  const townsPhrase = townList.length
    ? ` including ${townList.join(', ')}${lga.towns.length > 5 ? ' and more' : ''}.`
    : '.';
  return `${lga.name} is a local government area in ${state.name} State, ${state.region} Nigeria. ` +
    `The ${lga.name} postal code is ${c}${townsPhrase} Browse every town and postal code in ${lga.name} below.`;
}
function townSeo(town, lga, state) {
  return `${town.name}, ${lga.name} (${state.name} State) uses the postal code ${town.postalCode}. ` +
    `See the full address context, map location, and nearby postal codes for ${town.name}.`;
}
function codeSeo(code) {
  const s = new Set(code.locations.map((l) => l.state));
  const locPhrase = code.locations.length === 1
    ? `${code.locations[0].town}, ${code.locations[0].lga} in ${code.locations[0].state} State`
    : `${code.locationCount} areas across ${[...s].slice(0, 3).join(', ')}${s.size > 3 ? ' and more' : ''}`;
  return `Postal code ${code.code} is a valid Nigerian postcode used in ${locPhrase}. ` +
    `Verify ${code.code}, see all areas that use it, and learn how Nigerian postal codes work.`;
}

// --- Write outputs ---
const stats = {
  generatedAt: new Date().toISOString(),
  source: 'Vickylove5223/Nigeria-Dataset (MIT) + state coordinates (public domain geographic data)',
  sourceVersion: raw.metadata?.version,
  stateCount: states.length,
  regionCount: regions.length,
  lgaCount: states.reduce((a, s) => a + s.lgaCount, 0),
  lgaWithCodeCount: states.reduce((a, s) => a + s.lgaWithCodeCount, 0),
  townCount: states.reduce((a, s) => a + s.townCount, 0),
  codedTownCount: states.reduce((a, s) => a + s.lgas.reduce((b, l) => b + l.towns.filter((t) => t.postalCode).length, 0), 0),
  uniqueCodeCount: codes.length,
};

fs.writeFileSync(path.join(OUT, 'states.json'), JSON.stringify(states));
fs.writeFileSync(path.join(OUT, 'regions.json'), JSON.stringify(regions));
fs.writeFileSync(path.join(OUT, 'codes.json'), JSON.stringify(codes));
fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify(stats, null, 2));
fs.writeFileSync(path.join(OUT, 'seo.js'),
  `export const lgaSeo=${lgaSeo.toString()}\nexport const townSeo=${townSeo.toString()}\nexport const codeSeo=${codeSeo.toString()}\n`);

console.log('=== Postcodehub data build ===');
console.log(JSON.stringify(stats, null, 2));
console.log('LGA pages (have code/towns):', stats.lgaWithCodeCount);
console.log('Sample state:', states[0].name, '| lgas:', states[0].lgaCount, '| code-lgas:', states[0].lgaWithCodeCount);
console.log('Sample code:', JSON.stringify(codes[0]).slice(0, 180));
