// Codzienna aktualizacja danych: menu i ceny z Glovo (+ godziny, jeśli strona je podaje).
// Uruchamiane przez GitHub Actions (.github/workflows/update-data.yml).
// Zasada: jak czegoś nie uda się pobrać albo odczytać – zostają stare dane, nic się nie psuje.
import fs from "node:fs";

const FILE = "docs/knajpy.json";
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const today = new Date().toISOString().slice(0, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, " ").trim();
const zl = v => {
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", ".").replace(/[^\d.]/g, ""));
  return isFinite(n) && n > 0 && n < 1000 ? n.toFixed(2).replace(".", ",") + " zł" : null;
};

// --- wyciąganie danych ze strony sklepu ---
function jsonBlocks(html) {
  const out = [];
  const re = /<script[^>]*type="application\/(?:ld\+)?json"[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) { try { out.push(JSON.parse(m[1])); } catch {} }
  const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (nd) { try { out.push(JSON.parse(nd[1])); } catch {} }
  return out;
}
function walk(o, fn, depth = 0) {
  if (!o || typeof o !== "object" || depth > 40) return;
  fn(o);
  for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, fn, depth + 1);
}
function extractMenu(blocks) {
  const items = new Map();
  for (const b of blocks) walk(b, o => {
    const name = typeof o.name === "string" ? o.name.trim() : typeof o.title === "string" ? o.title.trim() : null;
    if (!name || name.length < 2 || name.length > 90) return;
    let price = null;
    if (o.price != null && typeof o.price !== "object") price = zl(o.price);
    else if (o.price && typeof o.price === "object") price = zl(o.price.amount ?? o.price.value ?? o.price.price);
    else if (o.offers) { const of = Array.isArray(o.offers) ? o.offers[0] : o.offers; if (of && of.price != null) price = zl(of.price); }
    else if (o.priceInfo && o.priceInfo.amount != null) price = zl(o.priceInfo.amount);
    if (price && !items.has(norm(name))) items.set(norm(name), [name, price]);
  });
  return [...items.values()];
}
const DAYS = { monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6 };
const hhmm = s => { const [h, m] = String(s).split(":").map(Number); return m ? `${h}:${String(m).padStart(2, "0")}` : `${h}`; };
function extractHours(blocks) {
  let h = null;
  for (const b of blocks) walk(b, o => {
    if (h || !Array.isArray(o.openingHoursSpecification)) return;
    const res = Array(7).fill("x"); let ok = 0;
    for (const s of o.openingHoursSpecification) {
      const days = (Array.isArray(s.dayOfWeek) ? s.dayOfWeek : [s.dayOfWeek]).map(d => DAYS[String(d).split("/").pop().toLowerCase()]);
      if (!s.opens || !s.closes) continue;
      for (const d of days) if (d != null) { res[d] = `${hhmm(s.opens)}-${hhmm(s.closes) === "0" ? "24" : hhmm(s.closes)}`; ok++; }
    }
    if (ok >= 3) h = res;
  });
  return h;
}

// --- główna pętla ---
let changed = 0;
const log = [];
for (const p of data.knajpy) {
  if (!p.glovo || p.ms) continue;   // ms = menu wpisane ręcznie z karty lokalu – nie ruszamy
  const url = `https://glovoapp.com/pl/pl/wagrowiec/stores/${p.glovo}`;
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36", "accept-language": "pl-PL,pl;q=0.9" } });
    if (r.status === 404) { log.push(`⚠️  ${p.n}: nie ma już w Glovo (404) – może zamknięte?`); continue; }
    if (!r.ok) { log.push(`–  ${p.n}: HTTP ${r.status}, zostawiam stare`); continue; }
    const blocks = jsonBlocks(await r.text());
    const found = extractMenu(blocks);
    const before = JSON.stringify([p.m, p.h]);
    if (found.length >= 3) {
      const byName = new Map(found.map(([n, c]) => [norm(n), c]));
      const old = p.m || [];
      const matched = old.filter(([n]) => byName.has(norm(n))).length;
      p.m = matched >= Math.min(3, old.length) && old.length
        ? old.map(([n, c]) => [n, byName.get(norm(n)) || c])   // te same dania, świeże ceny
        : found.slice(0, 10);                                   // menu się zmieniło – bierzemy nowe
    }
    const hours = extractHours(blocks);
    if (hours) p.h = hours;
    if (JSON.stringify([p.m, p.h]) !== before) { p.mu = today; changed++; log.push(`✅ ${p.n}: zaktualizowano`); }
    else log.push(`=  ${p.n}: bez zmian (znaleziono ${found.length} pozycji${hours ? ", godziny" : ""})`);
  } catch (e) {
    log.push(`–  ${p.n}: błąd ${e.message}, zostawiam stare`);
  }
  await sleep(1500);
}

console.log(log.join("\n"));
if (changed) {
  data.zaktualizowano = today;
  fs.writeFileSync(FILE, JSON.stringify(data, null, 1));
  console.log(`\nZmienione lokale: ${changed}`);
} else console.log("\nNic się nie zmieniło.");
