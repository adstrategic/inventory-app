"use client";

import { useRef } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PhotoUploaderProps {
  photos: string[];
  isAdding: boolean;
  onAdd: (files: FileList) => void;
  onRemove: (index: number) => void;
}

export function PhotoUploader({
  photos,
  isAdding,
  onAdd,
  onRemove,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Inspection photos</h3>
          <p className="text-xs text-muted-foreground">
            Upload as many photos as you need. {photos.length} loaded.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isAdding}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="mr-1.5 h-3.5 w-3.5" />
          {isAdding ? "Processing…" : "Add photos"}
        </Button>
        {/* Kept out of layout/focus so opening the picker cannot scroll the page */}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          disabled={isAdding}
          onChange={(event) => {
            if (event.target.files?.length) {
              onAdd(event.target.files);
              event.target.value = "";
            }
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {photos.map((photo, index) => (
          <div
            key={`${index}-${photo.slice(0, 24)}`}
            className="relative aspect-square overflow-hidden rounded-md border bg-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt={`Inspection photo ${index + 1}`}
              className="h-full w-full object-cover"
            />
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute right-1 top-1 h-6 w-6"
              onClick={() => onRemove(index)}
              aria-label={`Remove photo ${index + 1}`}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
        <button
          type="button"
          disabled={isAdding}
          onClick={() => inputRef.current?.click()}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground hover:bg-muted/50 disabled:opacity-50"
        >
          <Camera className="h-5 w-5" />
          <span className="text-[10px]">Add more</span>
        </button>
      </div>
    </div>
  );
}
