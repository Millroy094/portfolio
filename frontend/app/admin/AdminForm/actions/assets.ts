"use server";

import { fetchAssetUrl, requestUploadUrl, type AssetKind } from "@/lib/graphql/assets";

export async function createUploadUrl(kind: AssetKind, fileName: string, contentType: string) {
  return requestUploadUrl(kind, fileName, contentType);
}

export async function getAssetUrl(key: string): Promise<string | null> {
  return fetchAssetUrl(key);
}
