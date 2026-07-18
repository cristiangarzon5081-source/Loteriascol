import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SearchBar } from "@/components/SearchBar";
import { SearchResults } from "@/components/SearchResults";

export const metadata = {
  title: "Buscar resultados",
};

export default function BuscarPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q ?? "";

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8">
          <SearchBar />
          <SearchResults query={query} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
