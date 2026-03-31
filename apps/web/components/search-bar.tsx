"use client";

import { ArrowUpRight, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchBar({
  placeholder = "Search titles, tags, sources",
  className,
}: {
  placeholder?: string;
  className?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  return (
    <form
      className={className ?? "w-full"}
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
          params.set("q", value);
        } else {
          params.delete("q");
        }
        const queryString = params.toString();
        router.push(queryString ? `/search?${queryString}` : "/search");
      }}
    >
      <div className="gradient-stroke glass-panel flex items-center gap-3 p-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-slate-700">
          <Search className="h-4 w-4" />
        </div>
        <Input
          className="h-12 flex-1 border-0 bg-transparent px-0 shadow-none focus:bg-transparent"
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          value={value}
        />
        <Button className="min-w-[150px]" type="submit">
          Search
          <ArrowUpRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
