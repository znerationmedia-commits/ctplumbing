"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { parseWorkbook, type ParsedSheet } from "@/lib/parseExcel";

export default function NewProjectPage() {
  const router = useRouter();
  const [parsed, setParsed] = useState<ParsedSheet | null>(null);
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [location, setLocation] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr(null);
    try {
      const buf = await f.arrayBuffer();
      const p = parseWorkbook(buf);
      setParsed(p);
      setName(p.projectName);
    } catch (e: any) {
      setErr(e.message ?? "Failed to parse file");
    }
  }

  async function save() {
    if (!parsed) return;
    setBusy(true);
    setErr(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setErr("Not signed in"); setBusy(false); return; }

    const { data: proj, error: e1 } = await supabase
      .from("projects")
      .insert({ owner_id: user.id, name, client: client || null, location: location || null })
      .select("id").single();
    if (e1 || !proj) { setErr(e1?.message ?? "Failed"); setBusy(false); return; }

    for (let i = 0; i < parsed.sections.length; i++) {
      const s = parsed.sections[i];
      const { data: sec, error: e2 } = await supabase
        .from("sections")
        .insert({ project_id: proj.id, title: s.title, sort_order: i })
        .select("id").single();
      if (e2 || !sec) { setErr(e2?.message ?? "Failed"); setBusy(false); return; }

      if (s.items.length === 0) continue;
      const payload = s.items.map((it, j) => ({
        section_id: sec.id,
        item_code: it.item_code,
        description: it.description,
        unit: it.unit,
        qty_total: it.qty_total,
        qty_done: 0,
        total_unit: it.total_unit,
        total_qty: it.total_qty,
        sort_order: j,
      }));
      const { error: e3 } = await supabase.from("line_items").insert(payload);
      if (e3) { setErr(e3.message); setBusy(false); return; }
    }

    router.push(`/projects/${proj.id}`);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New project from Excel</h1>

      {!parsed && (
        <div className="bg-white border rounded p-6">
          <label className="block text-sm font-medium mb-2">Upload claim form (.xlsx)</label>
          <input type="file" accept=".xlsx,.xls" onChange={onFile} />
          {err && <p className="text-red-600 text-sm mt-2">{err}</p>}
          <p className="text-sm text-neutral-500 mt-3">
            Expected columns: <code>ITEM, DESCRIPTION, UNIT, QTY, TOTAL UNIT, TOTAL QTY</code>.
            Rows with only a description and no QTY are treated as section headers.
          </p>
        </div>
      )}

      {parsed && (
        <div className="space-y-4">
          <div className="bg-white border rounded p-4 grid gap-3 sm:grid-cols-3">
            <Field label="Project name" value={name} onChange={setName} />
            <Field label="Client" value={client} onChange={setClient} />
            <Field label="Location" value={location} onChange={setLocation} />
          </div>

          <div className="bg-white border rounded">
            <div className="px-4 py-3 border-b text-sm text-neutral-500">
              Preview — {parsed.sections.length} sections,{" "}
              {parsed.sections.reduce((n, s) => n + s.items.length, 0)} line items
            </div>
            <div className="max-h-[480px] overflow-auto divide-y">
              {parsed.sections.map((s, i) => (
                <div key={i} className="px-4 py-3">
                  <div className="font-medium">{s.title}</div>
                  <div className="text-sm text-neutral-500">{s.items.length} items</div>
                </div>
              ))}
            </div>
          </div>

          {err && <p className="text-red-600 text-sm">{err}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={busy}
              className="bg-neutral-900 text-white px-4 py-2 rounded disabled:opacity-50">
              {busy ? "Saving..." : "Save project"}
            </button>
            <button onClick={() => setParsed(null)} className="px-4 py-2 rounded border">
              Choose another file
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="block text-neutral-600 mb-1">{label}</span>
      <input className="w-full border rounded px-3 py-2" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
