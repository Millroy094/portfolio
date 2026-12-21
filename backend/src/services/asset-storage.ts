import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { config } from "../config.js";

// Default checksums would sign a CRC32 of the empty body into presigned PUT URLs, so S3 rejects the real upload.
const s3 = new S3Client({
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

const ASSET_PREFIXES = ["avatars/", "badges/"] as const;
const URL_TTL_SECONDS = 3600;

function bucket(): string {
  if (!config.assetsBucket) throw new Error("ASSETS_BUCKET is not configured");
  return config.assetsBucket;
}

export function isAssetKey(key: string): boolean {
  return ASSET_PREFIXES.some((prefix) => key.startsWith(prefix)) && !key.includes("..");
}

export function buildAssetKey(prefix: "avatars" | "badges", fileName: string): string {
  const safeName = fileName.replace(/[^\w.-]+/g, "-").slice(-100) || "file";
  return `${prefix}/${Date.now()}-${safeName}`;
}

export async function getDownloadUrl(key: string): Promise<string> {
  if (!isAssetKey(key)) throw new Error(`Invalid asset key: ${key}`);
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket(), Key: key }), {
    expiresIn: URL_TTL_SECONDS,
  });
}

export async function getUploadUrl(key: string, contentType: string): Promise<string> {
  if (!isAssetKey(key)) throw new Error(`Invalid asset key: ${key}`);
  return getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType }),
    { expiresIn: 300 },
  );
}

export async function signedAssetUrl(key: string | undefined): Promise<string | undefined> {
  if (!key || !isAssetKey(key)) return undefined;
  try {
    return await getDownloadUrl(key);
  } catch (error) {
    console.error(`Failed to sign URL for ${key}:`, error);
    return undefined;
  }
}
