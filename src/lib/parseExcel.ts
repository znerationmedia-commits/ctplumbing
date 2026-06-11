import * as XLSX from "xlsx";

export type ParsedItem = {
  item_code: string | null;
  description: string;
  unit: string | null;
  qty_total: number;
  total_unit: number | null;
  total_qty: number | null;
};

export type ParsedSection = {
  title: string;
  items: ParsedItem[];
};

export type ParsedSheet = {
  projectName: string;
  sections: ParsedSection[];
};

/**
 * Parse a BOQ/claim-form workbook. We expect roughly the layout in the user's
 * sample: header row containing ITEM | DESCRIPTION | UNIT | QTY | TOTAL UNIT | TOTAL QTY.
 * Rows where DESCRIPTION has text but ITEM, UNIT, QTY are all empty are treated
 * as section headers (e.g. "Roof Drainage", "Internal Cold Water Plumbing").
 */
export function parseWorkbook(buf: ArrayBuffer): ParsedSheet {
  const wb = XLSX.read(buf, { type: "array" });
  const wsName = wb.SheetNames[0];
  const ws = wb.Sheets[wsName];
  const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true });

  // Find the header row (case-insensitive search for "DESCRIPTION").
  let headerIdx = -1;
  let col = { item: 0, desc: 1, unit: 2, qty: 3, totalUnit: 4, totalQty: 5 };
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const r = rows[i].map((c) => (c == null ? "" : String(c).trim().toUpperCase()));
    const di = r.findIndex((c) => c === "DESCRIPTION");
    if (di !== -1) {
      headerIdx = i;
      col.desc = di;
      col.item = r.findIndex((c) => c === "ITEM");
      col.unit = r.findIndex((c) => c === "UNIT");
      col.qty = r.findIndex((c) => c === "QTY");
      col.totalUnit = r.findIndex((c) => c.replace(/\s+/g, " ") === "TOTAL UNIT");
      col.totalQty = r.findIndex((c) => c.replace(/\s+/g, " ") === "TOTAL QTY");
      break;
    }
  }
  if (headerIdx === -1) throw new Error("Could not find header row with 'DESCRIPTION'.");

  // Project name = first non-empty cell above the header, else sheet name.
  let projectName = wsName;
  for (let i = headerIdx - 1; i >= 0; i--) {
    const first = rows[i].find((c) => c != null && String(c).trim() !== "");
    if (first) { projectName = String(first).trim(); break; }
  }

  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const item = cell(r, col.item);
    const desc = cell(r, col.desc);
    const unit = cell(r, col.unit);
    const qty = num(r, col.qty);

    if (!desc) continue;

    const isSectionHeader = !item && !unit && qty == null;
    if (isSectionHeader) {
      current = { title: desc, items: [] };
      sections.push(current);
      continue;
    }

    if (!current) {
      current = { title: "General", items: [] };
      sections.push(current);
    }

    current.items.push({
      item_code: item,
      description: desc,
      unit,
      qty_total: qty ?? 0,
      total_unit: num(r, col.totalUnit),
      total_qty: num(r, col.totalQty),
    });
  }

  return { projectName, sections };
}

function cell(r: any[], idx: number): string | null {
  if (idx < 0 || idx >= r.length) return null;
  const v = r[idx];
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

function num(r: any[], idx: number): number | null {
  if (idx < 0 || idx >= r.length) return null;
  const v = r[idx];
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}
