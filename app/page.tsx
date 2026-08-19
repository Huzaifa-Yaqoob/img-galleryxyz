"use client";

import { useState } from "react";
import { UploadForm } from "@/components/UploadForm";
import { ImageGallery } from "@/components/ImageGallery";

export default function Home() {
  const [images, setImages] = useState<Array<{ key: string; url: string }>>([]);

  const handleUpload = (key: string, url: string) => {
    setImages((prev) => [...prev, { key, url }]);
  };

  const handleDelete = (key: string) => {
    setImages((prev) => prev.filter((img) => img.key !== key));
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="max-w-6xl mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h1 className="text-3xl font-bold mb-6 text-[var(--foreground)]">S3 Image Manager</h1>
            <UploadForm onImageUploaded={handleUpload} />
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-4 text-[var(--foreground)]">Gallery</h2>
            <ImageGallery onDelete={handleDelete} />
          </div>
        </div>
      </div>
    </div>
  );
}