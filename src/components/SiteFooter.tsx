export function SiteFooter() {
  return (
    <footer className="bg-neutral-900 text-neutral-300 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-8 text-sm flex flex-col gap-2">
        <p>
          LoteriasCol recopila resultados publicados por fuentes públicas de
          Colombia. Verifica siempre tu premio directamente con la lotería,
          el chance o Baloto oficial antes de reclamar.
        </p>
        <p className="text-neutral-500">
          © {new Date().getFullYear()} LoteriasCol. Este sitio no está afiliado
          oficialmente a ninguna lotería ni a Coljuegos.
        </p>
      </div>
    </footer>
  );
}
