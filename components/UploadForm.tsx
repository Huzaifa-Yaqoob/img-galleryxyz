"use client";

import { useState } from "react";

type UploadFormProps = {
  onImageUploaded: (key: string, url: string) => void;
};

export const UploadForm = ({ onImageUploaded }: UploadFormProps) => {
  const [file, setFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] || null);
  };

  const uploadFile = async () => {
    if (!file) return;

    const key = `images/${Date.now()}-${file.name}`;

    try {
      const searchParams = new URLSearchParams();
      searchParams.append("filename", key.split("/").pop() || file.name);
      searchParams.append("contentType", file.type || "image/jpeg");

      const urlRes = await fetch(
        `${window.location.origin}/api/upload?${searchParams}`
      );

      if (!urlRes.ok) {
        throw new Error("Failed to get upload URL");
      }

      const data = await urlRes.json();
      const uploadUrl = data.url;

      // Upload file to the presigned URL
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload file to S3");
      }

      onImageUploaded(data.key, uploadUrl);
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  return (
    <div className="p-6 bg-[var(--background)] rounded-lg shadow-md max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-[var(--foreground)]">Upload Image</h2>

      <div className="mb-4">
        <input
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="px-4 py-2 border rounded"
        />
      </div>

      {file && (
        <div>
          <p className="text-sm text-[var(--foreground)] mb-2">Selected: {file.name}</p>
          <button
            onClick={uploadFile}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-500"
          >
            Upload Image
          </button>
        </div>
      )}
    </div>
  );
};