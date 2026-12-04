import { NextResponse } from "next/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    const apiKey =
      process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Image upload service is not configured (missing IMGBB_API_KEY).",
        },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image file to upload." },
        { status: 400 },
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported file type. Upload JPEG, PNG, WEBP, or GIF.",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be 5MB or smaller.",
        },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    const imgbbBody = new URLSearchParams();
    imgbbBody.set("key", apiKey);
    imgbbBody.set("image", base64);

    const uploadRes = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: imgbbBody,
    });

    const result = await uploadRes.json().catch(() => null);
    if (!uploadRes.ok || !result?.success || !result?.data?.url) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error?.message || "Image upload failed. Please try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully",
        data: {
          url: result.data.display_url || result.data.url,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[Upload Route Error]", err);
    return NextResponse.json(
      { success: false, message: "Unexpected error while uploading image." },
      { status: 500 },
    );
  }
}

