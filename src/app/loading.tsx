export default function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-24">
      <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      <p className="text-lg text-neutral-500">Cargando resultados...</p>
    </div>
  );
}
