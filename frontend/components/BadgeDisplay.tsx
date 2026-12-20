"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { getAssetUrl } from "@/app/admin/AdminForm/actions/assets";

export function BadgeDisplay({ value }: { value: File | string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    async function resolveBadge() {
      if (value instanceof File) {
        setUrl(URL.createObjectURL(value));
        return;
      }

      if (value && value.length > 0) {
        setUrl(await getAssetUrl(value));
      }
    }

    resolveBadge();
  }, [value]);

  if (!url) return null;

  return (
    <Image
      alt="badge"
      src={url}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
      className="object-contain p-3"
    />
  );
}
