import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-24 px-4 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="text-2xl font-black">
        No encontramos esa lotería, chance o Baloto
      </h1>
      <p className="text-neutral-500 max-w-md">
        Puede que el nombre haya cambiado o que aún no la tengamos disponible.
        Revisa la lista completa en la página principal.
      </p>
      <Link href="/" className="btn-primary mt-2">
        Ver todas las loterías
      </Link>
    </div>
  );
}
