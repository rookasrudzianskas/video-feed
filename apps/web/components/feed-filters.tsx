"use client";

import { Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { Select } from "@/components/ui/select";

const aspectRatios = [
  { value: "", label: "All ratios" },
  { value: "PORTRAIT", label: "Portrait" },
  { value: "LANDSCAPE", label: "Landscape" },
  { value: "SQUARE", label: "Square" },
];

const durationBuckets = [
  { value: "", label: "Any length" },
  { value: "SHORT", label: "Short" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LONG", label: "Long" },
];

export function FeedFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : "/");
  };

  const selectedSort = searchParams.get("sort") ?? "latest";
  const selectedAspectRatio = searchParams.get("aspectRatio") ?? "";
  const selectedDuration = searchParams.get("durationBucket") ?? "";

  return (
    <div className="glass-panel gradient-stroke flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
          <Sparkles className="h-3.5 w-3.5" />
          Quick filters
        </div>
        <div className="flex flex-wrap gap-2">
          {["ugc", "hook", "beauty", "fitness", "fashion"].map((tag) => (
            <button
              className={`rounded-full border px-4 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                searchParams.get("tag") === tag
                  ? "border-primary bg-primary text-white shadow-[0_12px_24px_rgba(17,108,119,0.22)]"
                  : "border-white/80 bg-white/70 text-slate-700 hover:bg-white"
              }`}
              key={tag}
              onClick={() => updateParam("tag", searchParams.get("tag") === tag ? "" : tag)}
              type="button"
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select onChange={(event) => updateParam("aspectRatio", event.target.value)} value={selectedAspectRatio}>
          {aspectRatios.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select onChange={(event) => updateParam("durationBucket", event.target.value)} value={selectedDuration}>
          {durationBuckets.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <div className="flex rounded-full border border-white/80 bg-white/70 p-1">
          <button
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${selectedSort === "latest" ? "bg-primary text-white shadow-[0_10px_20px_rgba(17,108,119,0.22)]" : "text-slate-600"}`}
            onClick={() => updateParam("sort", "latest")}
            type="button"
          >
            Latest
          </button>
          <button
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${selectedSort === "trending" ? "bg-primary text-white shadow-[0_10px_20px_rgba(17,108,119,0.22)]" : "text-slate-600"}`}
            onClick={() => updateParam("sort", "trending")}
            type="button"
          >
            Trending
          </button>
        </div>
      </div>
    </div>
  );
}
