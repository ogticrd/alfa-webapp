"use client";

import { useEffect } from "react";

export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // PWA opcional: si falla el registro, el sitio funciona igual
      });
    }
  }, []);
  return null;
}
