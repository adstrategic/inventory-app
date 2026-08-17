"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getGoogleDrivePreviewUrl } from "@/lib/tutorials/google-drive-preview-url";

interface TutorialVideoButtonProps {
  videoUrl: string;
  title: string;
  label?: string;
}

export function TutorialVideoButton({
  videoUrl,
  title,
  label = "How-to video",
}: TutorialVideoButtonProps) {
  const [open, setOpen] = useState(false);
  const previewUrl = getGoogleDrivePreviewUrl(videoUrl);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="shrink-0 gap-2 text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(true)}
      >
        <CircleHelp className="h-4 w-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
          <DialogHeader className="space-y-1 px-6 py-4 pr-12">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Video tutorial for this feature.
            </DialogDescription>
          </DialogHeader>

          {open ? (
            <div className="aspect-video w-full bg-black">
              <iframe
                src={previewUrl}
                title={title}
                className="h-full w-full border-0"
                allow="encrypted-media; fullscreen"
                allowFullScreen
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
