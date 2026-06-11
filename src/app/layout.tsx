import "./globals.css";
import Link from "next/link";

export const metadata = { title: "Project Tracker", description: "BOQ progress tracker" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white">
          <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
            <Link href="/" className="font-semibold text-lg">Project Tracker</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">Projects</Link>
              <Link href="/projects/new" className="hover:underline">+ New from Excel</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
