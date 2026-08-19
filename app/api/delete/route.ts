import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";
import type { NextRequest } from "next/server";

const s3Client = new S3Client({
  region: process.env.NEXT_PUBLIC_AWS_REGION!,
});

export async function POST(request: NextRequest) {
  try {
    const { key } = await request.json();

    if (!key) {
      return new Response(JSON.stringify({ error: "Key is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const command = new DeleteObjectCommand({
      Bucket: process.env.BUCKET_NAME!,
      Key: key,
    });

    await s3Client.send(command);

    return new Response(JSON.stringify({ success: true, key }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Delete error:", error);
    return new Response(JSON.stringify({ error: "Failed to delete object" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}