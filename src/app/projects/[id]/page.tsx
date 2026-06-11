"use client";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { demoProjects } from "@/lib/demoData";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const initial = useMemo(() => demoProjects.find((p) => p.id === id), [id]);
  const [project, setProject] = useState(initial);

  if (!project) {
    return (
      <div>
        <p className="text-neutral-600 mb-3">Project not found.</p>
        <Link href="/" className="underline">Back to projects</Link>
      </div>
    );
  }

  const totals = (() => {
    let total = 0, done = 0;
    for (const s of project.sections) for (const it of s.items) {
      total += it.qty_total; done += it.qty_done;
    }
    return { total, done, pct: total > 0 ? (done / total) * 100 : 0 };
  })();

  function setQty(itemId: string, qty: number) {
    setProject((p) => p && ({
      ...p,
      sections: p.sections.map((s) => ({
        ...s,
        items: s.items.map((it) =>
          it.id === itemId
            ? { ...it, qty_done: Math.max(0, Math.min(it.qty_total, qty)) }
            : it,
        ),
      })),
    }));
  }

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-neutral-500 hover:underline">← All projects</Link>

      <div className="bg-white border rounded p-5">
        <h1 className="text-2xl font-semibold">{project.name}</h1>
        <div className="text-sm text-neutral-500 mb-4">
          {project.client} — {project.location} · <span className="text-neutral-700 font-medium">{project.total_units} units</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right text-sm w-36">
            <div className="font-semibold text-2xl">{totals.pct.toFixed(1)}%</div>
            <div className="text-neutral-500">{totals.done.toLocaleString()} / {totals.total.toLocaleString()}</div>
          </div>
          <div className="flex-1"><ProgressBar value={totals.pct} /></div>
        </div>
      </div>

      <div className="space-y-4">
        {project.sections.map((s) => {
          const sTotal = s.items.reduce((n, it) => n + it.qty_total, 0);
          const sDone = s.items.reduce((n, it) => n + it.qty_done, 0);
          const sPct = sTotal > 0 ? (sDone / sTotal) * 100 : 0;
          return (
            <section key={s.id} className="bg-white border rounded overflow-hidden">
              <header className="px-4 py-3 border-b flex items-center gap-4 bg-neutral-50">
                <h2 className="font-semibold flex-1">{s.title}</h2>
                <div className="text-sm text-neutral-500 w-24 text-right">{sDone} / {sTotal}</div>
                <div className="w-40"><ProgressBar value={sPct} /></div>
                <div className="text-sm w-12 text-right font-medium">{sPct.toFixed(0)}%</div>
              </header>
              <table className="w-full text-sm">
                <thead className="text-left text-neutral-500 bg-white">
                  <tr className="border-b">
                    <th className="px-3 py-2 w-14">Item</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2 w-14">Unit</th>
                    <th className="px-3 py-2 w-16 text-right" title="Quantity per unit (from claim form)">Qty/Unit</th>
                    <th className="px-3 py-2 w-20 text-right" title="Total qty = qty/unit × number of units">Total Qty</th>
                    <th className="px-3 py-2 w-24 text-right">Done</th>
                    <th className="px-3 py-2 w-32">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {s.items.map((it) => {
                    const pct = it.qty_total > 0 ? (it.qty_done / it.qty_total) * 100 : 0;
                    const complete = pct >= 100;
                    return (
                      <tr key={it.id} className={`border-t ${complete ? "bg-emerald-50/40" : ""}`}>
                        <td className="px-3 py-2 text-neutral-500">{it.item_code ?? ""}</td>
                        <td className="px-3 py-2">{it.description}</td>
                        <td className="px-3 py-2 text-neutral-500">{it.unit ?? ""}</td>
                        <td className="px-3 py-2 text-right text-neutral-500">{it.qty_per_unit}</td>
                        <td className="px-3 py-2 text-right font-medium">{it.qty_total.toLocaleString()}</td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            max={it.qty_total}
                            step="any"
                            value={it.qty_done}
                            onChange={(e) => setQty(it.id, Number(e.target.value) || 0)}
                            className="w-20 border rounded px-2 py-1 text-right"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <div className="flex-1"><ProgressBar value={pct} /></div>
                            <span className="text-xs text-neutral-500 w-10 text-right">{pct.toFixed(0)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-neutral-400 text-center pt-6">
        Prototype mode — quantity changes are kept in memory and reset on refresh.
      </p>
    </div>
  );
}
