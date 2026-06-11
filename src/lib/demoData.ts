export type DemoItem = {
  id: string;
  item_code: string | null;
  description: string;
  unit: string | null;
  qty_per_unit: number;   // QTY column on claim form
  qty_total: number;      // TOTAL QTY = qty_per_unit * total_units
  qty_done: number;
};
export type DemoSection = { id: string; title: string; items: DemoItem[] };
export type DemoProject = {
  id: string;
  name: string;
  client: string;
  location: string;
  total_units: number;     // TOTAL UNIT column on claim form
  unit_type: string;       // e.g. "Intermediate Unit"
  sections: DemoSection[];
};

let nextId = 1;
const id = () => `id-${nextId++}`;

function items(rows: Array<[string, string, string | null, number, number]>): Omit<DemoItem, "id">[] {
  // [item_code, description, unit, qty_per_unit, qty_done]
  return rows.map(([code, desc, unit, qty, done]) => ({
    item_code: code,
    description: desc,
    unit,
    qty_per_unit: qty,
    qty_total: qty * 78,
    qty_done: done,
  }));
}

function section(title: string, rows: Array<[string, string, string | null, number, number]>): DemoSection {
  return { id: id(), title, items: items(rows).map((i) => ({ ...i, id: id() })) };
}

// ---------- Project 1: Intermediate Unit (matches the claim form image exactly) ----------
const intermediateUnit: DemoProject = {
  id: "demo-1",
  name: "Intermediate Unit",
  client: "Skyline Developers Sdn Bhd",
  location: "Bandar Sunway, Selangor — 78 units",
  total_units: 78,
  unit_type: "Intermediate Unit",
  sections: [
    section("Roof Drainage", [
      ["1", "160mm diameter rainwater downpipes", "m", 7, 546],
      ["2", "160mm diameter dome grating", "no", 1, 78],
      ["3", "82mm diameter rainwater downpipes; to walls", "m", 6, 380],
      ["4", "82mm diameter rainwater downpipes; to slabs", "m", 6, 300],
      ["5", "82mm diameter rainwater downpipes; under slabs", "m", 8, 0],
      ["6", "82mm diameter dome grating", "no", 3, 156],
      ["7", "Stainless steel floor grating", "no", 2, 0],
      ["8", "Connection to perimeter drain", "no", 2, 0],
    ]),
    section("Internal Cold Water Plumbing", [
      ["1", "Supply and install internal cold water plumbing comprising HDPE and UPVC pipes complete with all short length", null, 1, 0],
      ["1a", "Underground", "item", 1, 78],
      ["1b", "Conceal Ground Floor", "item", 1, 78],
      ["1c", "Conceal First Floor", "item", 1, 40],
      ["1d", "Roof Water Tank Connection", "item", 1, 0],
      ["1e", "Car Pouch", "item", 1, 0],
      ["2", "350 Gallons Polytank water storage tank", "no", 1, 30],
      ["3", "25mm diameter stainless steel pipes individual unit meter position", "no", 1, 0],
      ["4", "Allow for testing and commisioning", "item", 1, 0],
    ]),
    section("Internal Sanitary Plumbing", [
      ["1", "Supply and install soil, waste and vent pipes of approved uPVC pipes; vent pipes to complete with vent pipe tiles", null, 1, 0],
      ["1a", "Underground", "item", 1, 78],
      ["1b", "Conceal & Vent pipe - GF", "item", 1, 78],
      ["1c", "First Floor", "item", 1, 45],
      ["1d", "Conceal & Vent pipe - 1F", "item", 1, 20],
      ["1e", "Roof", "item", 1, 0],
      ["2", "600mm x 450mm x 900mm; including 450mm x 600mm stainless steel manhole cover House Manhole", "no", 1, 78],
      ["3", "Allow for testing and commisioning", "no", 1, 0],
    ]),
    section("Sanitary Appliances — Water Closet", [
      ["1a", "Sorento SRTWC8840-RL (MB, Bath 1 & 2)", "no", 3, 0],
      ["1b", "Cabana C-fh114", "no", 3, 0],
      ["1c", "Cabana B2155-BLUE-NL", "no", 3, 0],
    ]),
    section("Sanitary Appliances — Basin and Basin Tap", [
      ["2a", "Sorento BBSRTWB1515 (Master Bathroom)", "no", 1, 0],
      ["2b", "Sorento Mocha MWB243 (Bath 1 & 2)", "no", 2, 0],
      ["2c", "Sorento SRTWT7443 (Master Bathroom)", "no", 1, 0],
      ["2d", "Cabana BBCB2807 (Bath 1 & 2)", "no", 2, 0],
      ["2e", "Cabana C-FH114", "no", 3, 0],
      ["2f", "Cabana B2155-BLUE-NL", "no", 3, 0],
      ["2g", "Sorento BBTPE-9204", "no", 3, 0],
      ["2h", "Sorento SRTPW0035-CR", "no", 3, 0],
    ]),
    section("Sanitary Appliances — Shower", [
      ["3a", "Claytan HS002002PCP (MB, Bath 1 & 2)", "no", 3, 0],
      ["3b", "Claytan UOS12017SKQT", "no", 3, 0],
    ]),
    section("Sanitary Appliances — Misc", [
      ["4", "Paper Holder", "no", 3, 0],
      ["5", "Bib tap", "no", 3, 0],
      ["6", "Floor Trap", "no", 5, 0],
    ]),
    section("Kitchen Sink and Tap", [
      ["7a", "Claytan NKS-AH-0810A/L", "no", 1, 0],
      ["7b", "Claytan UOPST52000SKHS", "no", 1, 0],
      ["7c", "Claytan CBTT3104", "no", 1, 0],
    ]),
    section("Other Fittings", [
      ["8", "Hose Bib Tap", "no", 3, 0],
      ["9", "Stopcock", "no", 6, 0],
    ]),
  ],
};

export const demoProjects: DemoProject[] = [intermediateUnit];

export function projectTotals(p: DemoProject) {
  let total = 0, done = 0;
  for (const s of p.sections) for (const i of s.items) {
    total += i.qty_total; done += i.qty_done;
  }
  return { total, done, pct: total > 0 ? (done / total) * 100 : 0 };
}
