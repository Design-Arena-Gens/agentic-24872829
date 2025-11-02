import { NextResponse } from "next/server";
import OpenAI from "openai";

let cachedClient: OpenAI | null = null;

function getClient(apiKey: string) {
  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey });
  }
  return cachedClient;
}

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY. Please configure it in your environment." },
        { status: 500 }
      );
    }

    const { prompt } = (await request.json()) as { prompt?: string };

    if (!prompt || typeof prompt !== "string" || prompt.trim().length < 5) {
      return NextResponse.json(
        { error: "Please provide a longer, descriptive prompt (at least 5 characters)." },
        { status: 400 }
      );
    }

    const client = getClient(apiKey);

    const response = await client.images.generate({
      model: "gpt-image-1",
      prompt: prompt.trim(),
      size: "1024x1024",
      quality: "high",
      response_format: "b64_json"
    });

    const image = response.data?.[0];

    if (!image || !image.b64_json) {
      return NextResponse.json(
        { error: "OpenAI did not return an image for this prompt. Try again." },
        { status: 502 }
      );
    }

    const imageBuffer = Buffer.from(image.b64_json, "base64");
    const dataUrl = `data:image/png;base64,${imageBuffer.toString("base64")}`;

    return NextResponse.json({ imageUrl: dataUrl });
  } catch (error) {
    console.error("[generate-image]", error);
    const message =
      error instanceof Error ? error.message : "Unexpected error generating image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
