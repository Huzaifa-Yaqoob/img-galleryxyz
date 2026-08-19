import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { NextRequest } from "next/server";

const s3Client = new S3Client({
  region: process.env.NEXT_PUBLIC_AWS_REGION!,
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bucket = searchParams.get("bucket") || process.env.BUCKET_NAME;

    if (!bucket) {
      return new Response(JSON.stringify({ error: "Bucket name required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const command = new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: "images/",
    });

    const result = await s3Client.send(command);

    const images = (result.Contents || [])
      .filter((object) => object.Key)
      .map((object) => {
        const key = object.Key;
        if (!key) return null;
        return { key };
      })
      .filter(Boolean) as Array<{ key: string }>;

    // Generate presigned URLs for each image
    const imageResults = await Promise.all(
      images.map(async (image) => {
        if (!image.key) return null;
        try {
          const getCommand = new GetObjectCommand({
            Bucket: bucket,
            Key: image.key,
          });
          const url = await getSignedUrl(s3Client, getCommand, { expiresIn: 86400 });
          return { key: image.key, url };
        } catch (err) {
          console.error("Error generating presigned URL:", err);
          return { key: image.key, url: null };
        }
      })
    );

    return new Response(JSON.stringify({ images: imageResults }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error listing images:", error);
    return new Response(JSON.stringify({ error: "Failed to list images" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}