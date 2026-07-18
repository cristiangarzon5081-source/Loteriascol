"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en la aplicación:", error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-24 px-4 text-center">
      <p className="text-5xl">😕</p>
      <h1 className="text-2xl font-black">
        Algo salió mal mostrando los resultados
      </h1>
      <p className="text-neutral-500 max-w-md">
        Tuvimos un problema inesperado. Esto no afecta tus números ni tus
        premios: solo intenta de nuevo en un momento.
      </p>
      <button onClick={() => reset()} className="btn-primary mt-2">
        Intentar de nuevo
      </button>
    </div>
  );
}
