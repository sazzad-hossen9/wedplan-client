"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImageFile } from "@/lib/api/client";
import { Button } from "@/components/ui/button";

interface ImageUploadFieldProps {
  label?: string;
  helperText?: string;
  multiple?: boolean;
  maxImages?: number;
  value: string[];
  onChange: (urls: string[]) => void;
  disabled?: boolean;
}

export function ImageUploadField({
  label = "Upload Image",
  helperText = "JPEG, PNG, or WEBP up to 5MB",
  multiple = false,
  maxImages = 5,
  value,
  onChange,
  disabled = false,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = multiple ? Math.max(0, maxImages - value.length) : 1;
    if (multiple && remainingSlots === 0) {
      toast.error(`You can upload up to ${maxImages} images.`);
      event.target.value = "";
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not a valid image file.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} exceeds the 5MB limit.`);
          continue;
        }
        const url = await uploadImageFile(file);
        uploadedUrls.push(url);
      }

      if (uploadedUrls.length > 0) {
        if (multiple) {
          onChange([...value, ...uploadedUrls]);
        } else {
          onChange([uploadedUrls[0]]);
        }
        toast.success(
          uploadedUrls.length === 1
            ? "Image uploaded successfully"
            : `${uploadedUrls.length} images uploaded successfully`,
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload image",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function removeImage(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {label && (
        <p className="text-sm font-medium text-[#2B2F1E]">{label}</p>
      )}

      <div
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={disabled || uploading ? -1 : 0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCE0C8] bg-[#FAF8F1] px-4 py-6 text-center transition ${
          disabled || uploading
            ? "cursor-not-allowed opacity-60"
            : "cursor-pointer hover:border-[#6B7B3A] hover:bg-[#EEF1E1]/40"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={multiple}
          disabled={disabled || uploading}
          onChange={handleFileSelect}
          className="sr-only"
          aria-label={label}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-[#4F5D2A]">
            <Loader2 className="size-7 animate-spin" />
            <p className="text-sm font-medium">Uploading image...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex size-10 items-center justify-center rounded-full bg-[#EEF1E1] text-[#6B7B3A]">
              <ImagePlus className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#2B2F1E]">
              Click to upload {multiple ? "images" : "an image"}
            </p>
            <p className="text-xs text-[#6B6F5E]">{helperText}</p>
          </div>
        )}
      </div>

      {value.length > 0 && (
        <div
          className={`grid gap-3 ${
            multiple ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 max-w-44"
          }`}
        >
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#E3E5D3] bg-[#EEF1E1]"
            >
              <Image
                src={url}
                alt={`Uploaded preview ${idx + 1}`}
                fill
                sizes="200px"
                className="object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                aria-label="Remove image"
                onClick={() => removeImage(idx)}
                className="absolute right-1.5 top-1.5 size-6 rounded-full opacity-90 shadow-xs"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

