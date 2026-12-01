"use client";

import { useCallback, useState } from "react";
import {
  generateUploadDropzone,
} from "@uploadthing/react";
import type { OurFileRouter } from "@/lib/uploadthing";
import { addJobPhotos, deleteJobPhoto } from "@/app/jobs/actions";

const UploadDropzone = generateUploadDropzone<OurFileRouter>();

type Photo = {
  id: string;
  url: string;
  filename: string;
};

type PhotoUploadProps = {
  jobId: number;
  photos: Photo[];
};

export function PhotoUpload({ jobId, photos }: PhotoUploadProps) {
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);

  const handleDelete = useCallback(async (photoId: string) => {
    if (!confirm("Delete this photo?")) return;
    setIsDeleting(photoId);
    await deleteJobPhoto(photoId);
    setIsDeleting(null);
  }, []);

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-ink">Photos</label>

      {/* Photo grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group aspect-square">
              <button
                type="button"
                onClick={() => setLightboxPhoto(photo)}
                className="w-full h-full"
              >
                <img
                  src={photo.url}
                  alt={photo.filename}
                  className="w-full h-full object-cover rounded-lg"
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(photo.id);
                }}
                disabled={isDeleting === photo.id}
                className="absolute top-1 right-1 w-6 h-6 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center"
              >
                {isDeleting === photo.id ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload dropzone */}
      <UploadDropzone
        endpoint="jobPhoto"
        onClientUploadComplete={async (res) => {
          console.log("Upload response:", res);
          if (res && res.length > 0) {
            const photoData = res.map((file) => ({
              url: file.ufsUrl || file.url,
              key: file.key,
              filename: file.name,
            }));
            console.log("Saving photos:", photoData);
            await addJobPhotos(jobId, photoData);
          }
        }}
        onUploadError={(error: Error) => {
          console.error("Upload error:", error);
          alert(`Upload failed: ${error.message}`);
        }}
        appearance={{
          container: "border-2 border-dashed border-line rounded-xl p-4 hover:border-muted transition-colors",
          label: "text-sm text-muted",
          allowedContent: "text-xs text-muted",
          button: "bg-ink text-white text-sm px-4 py-2 rounded-full hover:bg-ink/90 transition-colors ut-uploading:bg-ink/50",
        }}
      />

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxPhoto.url}
            alt={lightboxPhoto.filename}
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
