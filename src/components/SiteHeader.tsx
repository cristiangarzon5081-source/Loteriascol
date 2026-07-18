import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-brand-700 text-white">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-black tracking-tight">
            Loterías<span className="text-gold-400">Col</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/#baloto" className="hover:text-gold-300">
            Baloto
          </Link>
          <Link href="/#loterias" className="hover:text-gold-300">
            Loterías
          </Link>
          <Link href="/#chances" className="hover:text-gold-300">
            Chances
          </Link>
        </nav>
      </div>
    </header>
  );
}
