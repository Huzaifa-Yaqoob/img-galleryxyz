"use client";

import { useEffect, useState } from "react";
import type { ImageObject } from "@/types/s3";

type ImageGalleryProps = {
  onDelete: (key: string) => void;
};

export const ImageGallery = ({ onDelete }: ImageGalleryProps) => {
  const [images, setImages] = useState<Array<{ key: string; url: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        // Fetch images from the API route
        const res = await fetch(`${window.location.origin}/api/images`);
        if (!res.ok) throw new Error("Failed to fetch images");

        const data = await res.json();
        setImages(data.images || []);
      } catch (err) {
        console.error("Error fetching images:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [onDelete]);

  const handleDelete = async (key: string) => {
    try {
      const res = await fetch(`${window.location.origin}/api/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key }),
      });

      if (!res.ok) throw new Error("Failed to delete image");

      onDelete(key);
      setImages((prev) => prev.filter((img) => img.key !== key));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="p-6 bg-[var(--background)] rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-[var(--foreground)]">Image Gallery</h2>

      {loading ? (
        <p>Loading images...</p>
      ) : images.length === 0 ? (
        <p className="text-[var(--foreground)]">No images found. Upload some images above.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {images.map(({ key, url }) => (
            <div key={key} className="border rounded p-4 flex flex-col">
              <img
                src={url}
                alt={key}
                className="w-full h-48 object-cover mb-2"
                style={{ maxHeight: "200px" }}
              />
              <span className="text-sm text-[var(--foreground)] truncate">{key.split("/").pop()}</span>
              <button
                onClick={() => handleDelete(key)}
                className="mt-2 text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};