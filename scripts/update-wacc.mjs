#!/usr/bin/env node
/**
 * Fetches latest WACC-by-sector data from Damodaran's website (US HTML + EU Excel)
 * and generates src/data/sectorWacc.ts.
 *
 * Run: node scripts/update-wacc.mjs
 * Triggered automatically via "prebuild" in package.json.
 */

import { writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_FILE = join(ROOT, 'src', 'data', 'sectorWacc.ts');

const US_URL = 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/wacc.html';
const EU_URL = 'https://pages.stern.nyu.edu/~adamodar/pc/datasets/waccEurope.xls';

/** Normalize sector names: decode HTML entities, collapse whitespace. */
function cleanName(raw) {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ── US: parse HTML table ───────────────────────────────────────────────────

async function fetchUS() {
  const res = await fetch(US_URL);
  if (!res.ok) throw new Error(`US fetch failed: ${res.status}`);
  const html = await res.text();

  const results = {};
  const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let match;
  while ((match = rowRe.exec(html)) !== null) {
    const cells = [];
    const cellRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    let cm;
    while ((cm = cellRe.exec(match[1])) !== null) {
      cells.push(cm[1].replace(/<[^>]*>/g, '').trim());
    }
    if (cells.length >= 11) {
      const name = cleanName(cells[0]);
      const costOfCapital = cells[10];
      if (name && costOfCapital && costOfCapital.includes('%')) {
        const val = parseFloat(costOfCapital.replace('%', ''));
        if (!isNaN(val) && name !== 'Industry Name') {
          results[name] = val;
        }
      }
    }
  }
  return results;
}

// ── EU: parse Excel via xlsx ───────────────────────────────────────────────

async function fetchEU() {
  let XLSX;
  try {
    XLSX = await import('xlsx');
  } catch {
    console.warn('⚠  xlsx package not installed – skipping EU data. Run: npm i -D xlsx');
    return {};
  }

  const res = await fetch(EU_URL);
  if (!res.ok) throw new Error(`EU fetch failed: ${res.status}`);
  const buf = await res.arrayBuffer();
  const wb = XLSX.read(new Uint8Array(buf), { type: 'array' });

  const results = {};
  const sheetName = wb.SheetNames.find(n => n.toLowerCase().includes('industry'))
    || wb.SheetNames[wb.SheetNames.length - 1];
  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  let nameCol = -1;
  let costCol = -1;
  let headerRowIdx = -1;

  for (let i = 0; i < Math.min(rows.length, 25); i++) {
    const row = rows[i];
    if (!row) continue;
    for (let j = 0; j < row.length; j++) {
      const cell = String(row[j] || '').toLowerCase().trim();
      if (cell === 'industry name') nameCol = j;
      if (cell.includes('cost of capital') && cell.includes('euro')) costCol = j;
    }
    if (nameCol >= 0 && costCol >= 0) {
      headerRowIdx = i;
      break;
    }
  }

  // Fallback: "cost of capital" without "euro" (last such column)
  if (headerRowIdx < 0) {
    for (let i = 0; i < Math.min(rows.length, 25); i++) {
      const row = rows[i];
      if (!row) continue;
      nameCol = -1;
      costCol = -1;
      for (let j = 0; j < row.length; j++) {
        const cell = String(row[j] || '').toLowerCase().trim();
        if (cell === 'industry name') nameCol = j;
        if (cell.includes('cost of capital')) costCol = j;
      }
      if (nameCol >= 0 && costCol >= 0) {
        headerRowIdx = i;
        break;
      }
    }
  }

  if (headerRowIdx < 0) {
    console.warn('⚠  Could not find EU header row – skipping EU data');
    return {};
  }

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[nameCol]) continue;
    const name = cleanName(String(row[nameCol]));
    let val = row[costCol];
    if (val === undefined || val === null || name === '') continue;
    // Could be a percentage like 0.0781 or "7.81%"
    if (typeof val === 'string') {
      val = val.replace('%', '');
      val = parseFloat(val);
    }
    if (typeof val === 'number' && !isNaN(val)) {
      // If value is < 1, it's likely a decimal ratio (0.0781 = 7.81%)
      if (val > 0 && val < 1) val = Math.round(val * 10000) / 100;
      if (val > 0) results[name] = Math.round(val * 100) / 100;
    }
  }
  return results;
}

// ── Merge and generate TS file ─────────────────────────────────────────────

function generateTS(usData, euData) {
  const allSectors = new Set([...Object.keys(usData), ...Object.keys(euData)]);
  const sorted = [...allSectors].sort((a, b) => a.localeCompare(b));

  const today = new Date().toISOString().slice(0, 10);

  const entries = sorted
    .filter(s => !s.toLowerCase().startsWith('total market') && !s.toLowerCase().startsWith('grand total'))
    .map(s => {
      const us = usData[s] !== undefined ? usData[s] : null;
      const eu = euData[s] !== undefined ? euData[s] : null;
      return `  ${JSON.stringify(s)}: { us: ${us}, eu: ${eu} },`;
    })
    .join('\n');

  return `// Auto-generated by scripts/update-wacc.mjs — do not edit manually
// Source: Aswath Damodaran (https://pages.stern.nyu.edu/~adamodar/)
// Last updated: ${today}

export type SectorRegion = 'US' | 'EU';

export interface SectorWACCEntry {
  us: number | null;
  eu: number | null;
}

export const SECTOR_WACC: Record<string, SectorWACCEntry> = {
${entries}
};

export const SECTOR_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: '\\u2014 Custom (manual)' },
  ...Object.keys(SECTOR_WACC).sort().map(s => ({ value: s, label: s })),
];
`;
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔄 Updating Damodaran WACC data…');

  let usData = {};
  let euData = {};

  try {
    usData = await fetchUS();
    console.log(`  ✓ US: ${Object.keys(usData).length} sectors`);
  } catch (err) {
    console.warn(`  ⚠ US fetch failed: ${err.message}`);
  }

  try {
    euData = await fetchEU();
    console.log(`  ✓ EU: ${Object.keys(euData).length} sectors`);
  } catch (err) {
    console.warn(`  ⚠ EU fetch failed: ${err.message}`);
  }

  if (Object.keys(usData).length === 0 && Object.keys(euData).length === 0) {
    if (existsSync(OUT_FILE)) {
      console.log('  ℹ No data fetched – keeping existing file.');
      return;
    }
    console.error('  ✗ No data and no existing file – cannot proceed.');
    process.exit(1);
  }

  const ts = generateTS(usData, euData);
  writeFileSync(OUT_FILE, ts, 'utf-8');
  console.log(`  ✓ Written ${OUT_FILE}`);
}

main().catch(err => {
  console.error('update-wacc failed:', err);
  if (!existsSync(OUT_FILE)) process.exit(1);
});
