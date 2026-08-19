import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { NextRequest } from "next/server";

const s3Client = new S3Client({
  region: process.env.NEXT_PUBLIC_AWS_REGION!,
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("filename") || `image-${Date.now()}`;
    const contentType = searchParams.get("contentType") || "image/jpeg";

    const command = new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME!,
      Key: `images/${fileName}`,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return new Response(JSON.stringify({ url, key: `images/${fileName}` }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Upload presign error:", error);
    return new Response(JSON.stringify({ error: "Failed to generate upload URL" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}