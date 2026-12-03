"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_NAMES } from "@/lib/constants";
import type { ServiceCategory, ServiceItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploadField } from "@/components/shared/ImageUploadField";

export interface ServiceFormValues {
  serviceName: string;
  category: ServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
}

interface ServiceFormProps {
  initialData?: ServiceItem | null;
  submitLabel?: string;
  submitting?: boolean;
  onSubmit: (values: ServiceFormValues) => Promise<void>;
}

export function ServiceForm({
  initialData,
  submitLabel = "Publish Service",
  submitting = false,
  onSubmit,
}: ServiceFormProps) {
  const [serviceName, setServiceName] = useState(
    initialData?.serviceName || "",
  );
  const [category, setCategory] = useState<ServiceCategory>(
    initialData?.category || CATEGORY_NAMES[0],
  );
  const [price, setPrice] = useState(
    initialData?.price ? String(initialData.price) : "",
  );
  const [location, setLocation] = useState(initialData?.location || "");
  const [description, setDescription] = useState(
    initialData?.description || "",
  );
  const [images, setImages] = useState<string[]>(initialData?.images || []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (serviceName.trim().length < 3) {
      toast.error("Service name must be at least 3 characters.");
      return;
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      toast.error("Please enter a valid positive price.");
      return;
    }
    if (location.trim().length < 2) {
      toast.error("Please enter a valid location.");
      return;
    }
    if (description.trim().length < 20) {
      toast.error("Description must be at least 20 characters.");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload at least one service image.");
      return;
    }

    await onSubmit({
      serviceName: serviceName.trim(),
      category,
      description: description.trim(),
      price: parsedPrice,
      location: location.trim(),
      images,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="service-name">Service Name</Label>
          <Input
            id="service-name"
            name="serviceName"
            required
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="e.g. Golden Hour Editorial Wedding Photography"
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-category">Service Category</Label>
          <Select
            value={category}
            onValueChange={(val) => {
              if (val) setCategory(val as ServiceCategory);
            }}
          >
            <SelectTrigger
              id="service-category"
              className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
            >
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              {CATEGORY_NAMES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-price">Price (USD)</Label>
          <Input
            id="service-price"
            name="price"
            type="number"
            min="1"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 2400"
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-location">Location</Label>
          <Input
            id="service-location"
            name="location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Austin, TX"
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="service-description">Description</Label>
        <Textarea
          id="service-description"
          name="description"
          rows={5}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what couples receive, package hours, deliverables, and style..."
          className="bg-[#FAF8F1] border-[#DCE0C8]"
        />
      </div>

      <ImageUploadField
        label="Service Images (1 to 5 images)"
        helperText="Upload wedding photos showcasing this service (JPEG, PNG, WEBP up to 5MB each)"
        multiple
        maxImages={5}
        value={images}
        onChange={setImages}
        disabled={submitting}
      />

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="h-10 bg-[#6B7B3A] px-6 text-white hover:bg-[#4F5D2A]"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}

