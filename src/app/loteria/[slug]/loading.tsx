export default function LoadingGameDetail() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8 w-full">
      <div className="h-10 w-2/3 bg-neutral-200 rounded-lg animate-pulse" />
      <div className="card h-40 bg-neutral-100 animate-pulse" />
      <div className="card h-20 bg-neutral-100 animate-pulse" />
      <div className="flex flex-col gap-3">
        <div className="h-8 w-48 bg-neutral-200 rounded-lg animate-pulse" />
        <div className="card h-64 bg-neutral-100 animate-pulse" />
      </div>
    </div>
  );
}
