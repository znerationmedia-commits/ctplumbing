"use client";
import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { demoProjects, projectTotals } from "@/lib/demoData";

export default function Home() {
  const rows = demoProjects.map((p) => ({ p, ...projectTotals(p) }));
  const portfolio = rows.reduce(
    (acc, r) => ({ total: acc.total + r.total, done: acc.done + r.done }),
    { total: 0, done: 0 },
  );
  const portfolioPct = portfolio.total > 0 ? (portfolio.done / portfolio.total) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="text-sm text-neutral-500">Prototype — using sample data from your claim form</p>
        </div>
        <Link href="/projects/new" className="bg-neutral-900 text-white px-4 py-2 rounded text-sm">
          + New from Excel
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Stat label="Active projects" value={rows.length.toString()} />
        <Stat label="Portfolio progress" value={`${portfolioPct.toFixed(1)}%`} />
        <Stat label="Items done / total" value={`${portfolio.done} / ${portfolio.total}`} />
      </div>

      <div className="grid gap-3">
        {rows.map(({ p, total, done, pct }) => (
          <Link key={p.id} href={`/projects/${p.id}`}
            className="bg-white rounded border p-4 hover:border-neutral-400 transition-colors block">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-neutral-500">{p.client} — {p.location}</div>
              </div>
              <div className="text-right text-sm">
                <div className="font-semibold text-lg">{pct.toFixed(1)}%</div>
                <div className="text-neutral-500">{done} / {total}</div>
              </div>
            </div>
            <ProgressBar value={pct} />
            <div className="mt-3 flex flex-wrap gap-2">
              {p.sections.slice(0, 5).map((s) => {
                const t = s.items.reduce((n, i) => n + i.qty_total, 0);
                const d = s.items.reduce((n, i) => n + i.qty_done, 0);
                const pp = t > 0 ? (d / t) * 100 : 0;
                return (
                  <span key={s.id} className="text-xs px-2 py-1 rounded-full bg-neutral-100 text-neutral-700">
                    {s.title} · {pp.toFixed(0)}%
                  </span>
                );
              })}
              {p.sections.length > 5 && (
                <span className="text-xs px-2 py-1 text-neutral-500">+{p.sections.length - 5} more</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border rounded p-4">
      <div className="text-xs text-neutral-500 uppercase tracking-wide">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
    </div>
  );
}
