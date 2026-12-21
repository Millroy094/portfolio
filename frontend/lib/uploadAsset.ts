import { createUploadUrl } from "@/app/admin/AdminForm/actions/assets";
import type { AssetKind } from "@/lib/graphql/assets";

export async function uploadAsset(kind: AssetKind, value: unknown): Promise<string | undefined> {
  if (typeof File !== "undefined" && value instanceof File) {
    const { key, url } = await createUploadUrl(kind, value.name, value.type);
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": value.type },
      body: value,
    });
    if (!response.ok) throw new Error(`Upload failed with status ${response.status}`);
    return key;
  }
  if (typeof value === "string") return value;
  return undefined;
}
