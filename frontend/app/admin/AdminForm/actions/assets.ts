"use server";

import { graphqlRequest } from "@/lib/graphql";

export type AssetKind = "AVATAR" | "BADGE";

export async function createUploadUrl(kind: AssetKind, fileName: string, contentType: string) {
  const { createUploadUrl } = await graphqlRequest<{
    createUploadUrl: { key: string; url: string };
  }>(
    `mutation CreateUploadUrl($kind: AssetKind!, $fileName: String!, $contentType: String!) {
      createUploadUrl(kind: $kind, fileName: $fileName, contentType: $contentType) { key url }
    }`,
    { kind, fileName, contentType },
    { authenticated: true },
  );
  return createUploadUrl;
}

export async function getAssetUrl(key: string): Promise<string | null> {
  const { assetUrl } = await graphqlRequest<{ assetUrl: string | null }>(
    `query AssetUrl($key: String!) { assetUrl(key: $key) }`,
    { key },
  );
  return assetUrl;
}
