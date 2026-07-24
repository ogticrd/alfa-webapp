"use client";

import dynamic from "next/dynamic";

const Inner = dynamic(() => import("./mini-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="h-[180px] w-full rounded-md border border-border bg-secondary" />
  ),
});

export function MiniMap({ lat, lng }: { lat: number; lng: number }) {
  return <Inner lat={lat} lng={lng} />;
}
