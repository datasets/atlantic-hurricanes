// Build data/*.csv from the archived NOAA NHC HURDAT2 Atlantic file.
// Plain Node, no dependencies. Deterministic: same input, same output.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'archive/hurdat2-1851-2025-092326.txt';

const text = readFileSync(join(root, SOURCE), 'utf8');
const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');

// Parse header + data lines.
const storms = [];
let current = null;
for (const line of lines) {
  const f = line.split(',').map((s) => s.trim());
  if (/^AL\d{6}$/.test(f[0])) {
    current = { id: f[0], name: f[1], year: Number(f[0].slice(4, 8)), expected: Number(f[2]), records: [] };
    storms.push(current);
    continue;
  }
  const [date, time, ident, status, lat, lon, wind, pres] = f;
  const latN = Number(lat.slice(0, -1)) * (lat.endsWith('S') ? -1 : 1);
  const lonE = Number(lon.slice(0, -1)) * (lon.endsWith('W') ? -1 : 1);
  const w = Number(wind);
  const p = Number(pres);
  current.records.push({
    date,
    time,
    datetime: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T${time.slice(0, 2)}:${time.slice(2, 4)}:00Z`,
    ident,
    status,
    lat: latN,
    lon: lonE,
    wind: w < 0 ? null : w, // -99 = not assigned (1967 non-developing depressions)
    pres: p < 0 ? null : p, // -999 = missing
  });
}
for (const s of storms) {
  if (s.records.length !== s.expected) throw new Error(`${s.id}: expected ${s.expected} rows, got ${s.records.length}`);
}

const TROPICAL_STORM_PLUS = new Set(['TS', 'HU', 'SS']);
const isSynoptic = (r) => ['0000', '0600', '1200', '1800'].includes(r.time);
const category = (kt) => (kt >= 137 ? 5 : kt >= 113 ? 4 : kt >= 96 ? 3 : kt >= 83 ? 2 : kt >= 64 ? 1 : null);
const isoDate = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
// ACE: sum of (max wind in kt)^2 / 10^4 over the 6-hourly synoptic times (00, 06, 12, 18 UTC)
// while the system is a tropical storm, subtropical storm or hurricane (status TS, HU or SS) with winds of 34 kt or more.
// Including subtropical storm periods matches NOAA NCEI's published 2024 value (162); older NOAA CPC summaries counted TS and HU only.
const ACE_STATUSES = new Set(['TS', 'HU', 'SS']);
const aceOf = (records) =>
  records.filter((r) => isSynoptic(r) && ACE_STATUSES.has(r.status) && r.wind !== null && r.wind >= 34).reduce((a, r) => a + r.wind * r.wind, 0) / 1e4;
const r4 = (x) => Math.round(x * 1e4) / 1e4;
const fmt = (x) => (x === null || x === undefined ? '' : String(x));
const csvField = (v) => {
  const s = fmt(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (header, rows) => [header.join(','), ...rows.map((r) => r.map(csvField).join(','))].join('\n') + '\n';

// storms.csv
const PEAK_ORDER = ['HU', 'TS', 'SS', 'TD', 'SD'];
const stormRows = [];
const stormStats = [];
for (const s of storms) {
  const winds = s.records.map((r) => r.wind).filter((w) => w !== null);
  const press = s.records.map((r) => r.pres).filter((p) => p !== null);
  const statuses = new Set(s.records.map((r) => r.status));
  const peakStatus = PEAK_ORDER.find((st) => statuses.has(st)) ?? 'other';
  const huWinds = s.records.filter((r) => r.status === 'HU' && r.wind !== null).map((r) => r.wind);
  const peakCat = huWinds.length ? category(Math.max(...huWinds)) : null;
  const named = s.records.some((r) => TROPICAL_STORM_PLUS.has(r.status));
  const ace = aceOf(s.records);
  stormStats.push({ year: s.year, named, hurricane: peakStatus === 'HU', major: peakCat !== null && peakCat >= 3, ace });
  stormRows.push([
    s.id,
    s.name,
    s.year,
    isoDate(s.records[0].date),
    isoDate(s.records[s.records.length - 1].date),
    winds.length ? Math.max(...winds) : null,
    press.length ? Math.min(...press) : null,
    peakStatus,
    peakCat,
    r4(ace),
  ]);
}

// seasons.csv
const years = [...new Set(storms.map((s) => s.year))].sort((a, b) => a - b);
const seasonRows = years.map((y) => {
  const ss = stormStats.filter((s) => s.year === y);
  return [y, ss.filter((s) => s.named).length, ss.filter((s) => s.hurricane).length, ss.filter((s) => s.major).length, r4(ss.reduce((a, s) => a + s.ace, 0))];
});

// track.csv
const trackRows = [];
for (const s of storms) {
  for (const r of s.records) {
    trackRows.push([s.id, r.datetime, r.ident || null, r.status, r.lat, r.lon, r.wind, r.pres]);
  }
}

mkdirSync(join(root, 'data'), { recursive: true });
writeFileSync(
  join(root, 'data/storms.csv'),
  toCsv(['storm_id', 'name', 'year', 'start_date', 'end_date', 'max_wind_kt', 'min_pressure_mb', 'peak_status', 'peak_category', 'ace'], stormRows),
);
writeFileSync(join(root, 'data/seasons.csv'), toCsv(['year', 'named_storms', 'hurricanes', 'major_hurricanes', 'ace'], seasonRows));
writeFileSync(
  join(root, 'data/track.csv'),
  toCsv(['storm_id', 'datetime', 'record_identifier', 'status', 'latitude', 'longitude', 'max_wind_kt', 'min_pressure_mb'], trackRows),
);
console.log(`storms: ${stormRows.length}, seasons: ${seasonRows.length}, track points: ${trackRows.length}`);
