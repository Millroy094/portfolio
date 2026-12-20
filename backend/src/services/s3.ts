import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({ region: process.env.AWS_REGION || "eu-west-2" });
const bucketName = process.env.S3_BUCKET || "portfolio-assets";

export async function getSignedDownloadUrl(key: string, expirationSeconds: number = 3600): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    });
    const url = await getSignedUrl(s3Client, command, { expiresIn: expirationSeconds });
    return url;
  } catch (error) {
    console.error("Error generating download URL:", error);
    throw error;
  }
}

export async function getSignedUploadUrl(key: string, contentType: string, expirationSeconds: number = 3600): Promise<string> {
  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: contentType,
    });
    const url = await getSignedUrl(s3Client, command, { expiresIn: expirationSeconds });
    return url;
  } catch (error) {
    console.error("Error generating upload URL:", error);
    throw error;
  }
}

export async function deleteS3Object(key: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    });
    await s3Client.send(command);
  } catch (error) {
    console.error("Error deleting S3 object:", error);
    throw error;
  }
}

export function getBucketName(): string {
  return bucketName;
}
