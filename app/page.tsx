"use client";

import { useCallback, useMemo, useState } from "react";
import { Sparkles, Wand2, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type GenerationResult = {
  url: string;
  prompt: string;
};

const promptPresets = [
  "A futuristic city skyline at golden hour with flying cars",
  "An astronaut discovering a bioluminescent jungle, digital art",
  "Minimalist product mockup of smart glasses on a marble table"
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);

  const canGenerate = prompt.trim().length > 4 && !isGenerating;

  const handleGenerate = useCallback(
    async (value?: string) => {
      const promptToUse = value ?? prompt;
      if (!promptToUse.trim() || isGenerating) {
        return;
      }
      setError(null);
      setIsGenerating(true);
      setResult(null);
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ prompt: promptToUse.trim() })
        });

        if (!response.ok) {
          const { error: message } = await response.json();
          throw new Error(message ?? "Failed to generate image.");
        }

        const data = (await response.json()) as { imageUrl: string };
        setResult({
          url: data.imageUrl,
          prompt: promptToUse
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setIsGenerating(false);
      }
    },
    [isGenerating, prompt]
  );

  const onSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void handleGenerate();
    },
    [handleGenerate]
  );

  const imageDownloadName = useMemo(() => {
    if (!result) {
      return "";
    }
    const slug = result.prompt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
    return `${slug || "vision-smith"}-${Date.now()}.png`;
  }, [result]);

  const handleDownload = useCallback(() => {
    if (!result) {
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = result.url;
    anchor.download = imageDownloadName || "vision-smith.png";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }, [imageDownloadName, result]);

  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-16">
      <section className="mx-auto flex w-full max-w-4xl flex-col gap-12">
        <header className="flex flex-col gap-6 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 shadow-lg">
            <Sparkles className="size-4 text-accent" />
            <span>VisionSmith · Instant AI Imagery</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Imagine anything. Let VisionSmith paint it for you.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white/70">
            Craft high-quality visuals from simple text prompts. Type your idea,
            press enter, and download the result in seconds.
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="relative rounded-3xl border border-white/10 bg-white/10 p-6 shadow-[0_40px_100px_-60px_rgba(99,102,241,0.8)] backdrop-blur"
        >
          <div className="flex flex-col gap-4">
            <label htmlFor="prompt" className="text-sm font-medium text-white/80">
              Describe your dream visual
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="prompt"
                name="prompt"
                placeholder="e.g. Hyperrealistic portrait of a cyberpunk samurai in neon rain"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void handleGenerate();
                  }
                }}
                className="flex-1"
                autoFocus
              />
              <Button
                type="submit"
                disabled={!canGenerate}
                className="inline-flex min-w-[160px] items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Crafting…
                  </>
                ) : (
                  <>
                    <Wand2 className="size-4" />
                    Generate
                  </>
                )}
              </Button>
            </div>
            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {promptPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                className={cn(
                  "rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/70 transition hover:border-accent/60 hover:text-white",
                  prompt === preset && "border-accent/70 text-white"
                )}
                onClick={() => {
                  setPrompt(preset);
                  void handleGenerate(preset);
                }}
              >
                {preset}
              </button>
            ))}
          </div>
        </form>

        <section className="grid gap-6 md:grid-cols-[minmax(0,1fr)]">
          <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-2xl backdrop-blur">
            <div className="grid gap-6 p-6 sm:p-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    {result ? "Your generated image" : "Output preview"}
                  </h2>
                  <p className="text-sm text-white/60">
                    {result
                      ? result.prompt
                      : "Results will appear here once your image is generated."}
                  </p>
                </div>
                {result && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    <Download className="size-4" />
                    Download
                  </Button>
                )}
              </div>

              <div className="relative min-h-[320px] overflow-hidden rounded-2xl border border-white/5 bg-black/40">
                {isGenerating && (
                  <div className="absolute inset-0 z-10 grid place-items-center bg-black/60 backdrop-blur">
                    <div className="flex flex-col items-center gap-3 text-center text-white/80">
                      <Loader2 className="size-10 animate-spin" />
                      <span>Breathing life into your idea…</span>
                    </div>
                  </div>
                )}
                {result ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={result.url}
                    alt={`AI generated: ${result.prompt}`}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="grid size-full place-items-center border border-dashed border-white/20 text-center text-sm text-white/50">
                    Upload space reserved for your masterpiece.
                  </div>
                )}
              </div>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
