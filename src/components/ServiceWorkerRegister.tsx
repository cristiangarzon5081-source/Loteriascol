"use client";

import { useEffect } from "react";

/** Registra el service worker de la PWA una vez que la página cargó. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("No se pudo registrar el service worker:", err);
      });
    });
  }, []);

  return null;
}
